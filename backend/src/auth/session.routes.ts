import { resolvePermissions } from "@/model/permission.service.js";
import { RefreshSession } from "@/model/refreshSession.js";
import { User } from "../model/user.js";
import bcrypt from "bcryptjs";
import { Router, type Request, type Response } from "express";
import jwt from "jsonwebtoken";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { verifyJwt, type AuthenticatedRequest } from "@/middleware/verifyJWT.js";

const authRoutes = Router();
const ACCESS_TOKEN_TTL_MS = 15 * 60 * 1000;
const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
};

const hashRefreshToken = (token: string) =>
    createHash("sha256").update(token).digest("hex");

const createAccessToken = (userId: string, companyId: string | null, role: string, secret: string) => jwt.sign(
    {
        userId,
        companyId,
        role,
    },
    secret,
    { expiresIn: "15m" }
);

const setAuthCookies = (res: Response, accessToken: string, refreshToken: string) => {
    res.cookie("token", accessToken, { ...cookieOptions, maxAge: ACCESS_TOKEN_TTL_MS });
    res.cookie("refreshToken", refreshToken, { ...cookieOptions, maxAge: REFRESH_TOKEN_TTL_MS });
};

const clearAuthCookies = (res: Response) => {
    res.clearCookie("token", cookieOptions);
    res.clearCookie("refreshToken", cookieOptions);
};

authRoutes.get("/me", verifyJwt, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ message: "Authentication required" });
        }

        const user = await User.findById(userId);
        if (!user || !user.isActive) {
            return res.status(401).json({ message: "User session is no longer valid" });
        }

        return res.status(200).json({
            id: String(user._id),
            name: user.name,
            username: user.username,
            email: user.email,
            role: user.role,
            companyId: user.companyId ? String(user.companyId) : null,
            permissions: resolvePermissions(user),
        });
    } catch (error) {
        console.error("Fetch current user error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
});

authRoutes.post("/refresh", async (req: Request, res: Response) => {
    try {
        const refreshToken = req.cookies?.refreshToken;
        const jwtSecret = process.env.JWT_SECRET;
        if (!refreshToken || !jwtSecret) {
            clearAuthCookies(res);
            return res.status(401).json({ message: "Refresh session is invalid or expired" });
        }

        const tokenHash = hashRefreshToken(refreshToken);
        const session = await RefreshSession.findOne({ tokenHash });
        if (!session) {
            clearAuthCookies(res);
            return res.status(401).json({ message: "Refresh session is invalid or expired" });
        }

        if (session.revokedAt || session.expiresAt <= new Date()) {
            if (session.revokedAt) {
                await RefreshSession.updateMany(
                    { familyId: session.familyId, revokedAt: null },
                    { $set: { revokedAt: new Date() } }
                );
            }
            clearAuthCookies(res);
            return res.status(401).json({ message: "Refresh session is invalid or expired" });
        }

        const user = await User.findById(session.userId);
        if (!user || !user.isActive) {
            await RefreshSession.updateMany(
                { familyId: session.familyId, revokedAt: null },
                { $set: { revokedAt: new Date() } }
            );
            clearAuthCookies(res);
            return res.status(401).json({ message: "Refresh session is invalid or expired" });
        }

        const now = new Date();
        const claimedSession = await RefreshSession.findOneAndUpdate(
            { _id: session._id, revokedAt: null, expiresAt: { $gt: now } },
            { $set: { revokedAt: now } },
            { new: true }
        );
        if (!claimedSession) {
            await RefreshSession.updateMany(
                { familyId: session.familyId, revokedAt: null },
                { $set: { revokedAt: new Date() } }
            );
            clearAuthCookies(res);
            return res.status(401).json({ message: "Refresh session is invalid or expired" });
        }

        const nextRefreshToken = randomBytes(32).toString("base64url");
        const nextTokenHash = hashRefreshToken(nextRefreshToken);
        await RefreshSession.create({
            userId: user._id,
            tokenHash: nextTokenHash,
            familyId: session.familyId,
            expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
        });
        await RefreshSession.updateOne(
            { _id: session._id },
            { $set: { replacedByTokenHash: nextTokenHash } }
        );

        const accessToken = createAccessToken(String(user._id), user.companyId ? String(user.companyId) : null, user.role, jwtSecret);
        setAuthCookies(res, accessToken, nextRefreshToken);
        return res.status(200).json({ message: "Session refreshed" });
    } catch (error) {
        console.error("Refresh session error:", error);
        clearAuthCookies(res);
        return res.status(500).json({ message: "Internal server error" });
    }
});

authRoutes.post("/logout", async (req: Request, res: Response) => {
    try {
        const refreshToken = req.cookies?.refreshToken;
        if (refreshToken) {
            const tokenHash = hashRefreshToken(refreshToken);
            await RefreshSession.updateMany({ tokenHash }, { $set: { revokedAt: new Date() } });
        }
        clearAuthCookies(res);
        return res.status(200).json({ message: "Logged out" });
    } catch (error) {
        console.error("Logout error:", error);
        clearAuthCookies(res);
        return res.status(500).json({ message: "Internal server error" });
    }
});

authRoutes.post("/login", async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body ?? {};

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+passwordHash");
        if (!user) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        if (!user.isActive) {
            return res.status(403).json({ message: "Account is disabled" });
        }

        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            console.error("JWT_SECRET is not configured");
            return res.status(500).json({ message: "Internal server error" });
        }

        const refreshToken = randomBytes(32).toString("base64url");
        await RefreshSession.create({
            userId: user._id,
            tokenHash: hashRefreshToken(refreshToken),
            familyId: randomUUID(),
            expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
        });

        setAuthCookies(
            res,
            createAccessToken(
                String(user._id),
                user.companyId ? String(user.companyId) : null,
                user.role,
                jwtSecret
            ),
            refreshToken
        );

        return res.status(200).json({
            message: "Login successful",
            user: {
                id: String(user._id),
                name: user.name,
                username: user.username,
                email: user.email,
                role: user.role,
                companyId: user.companyId ? String(user.companyId) : null,
                permissions: resolvePermissions(user),
            },
        });
    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
});

export default authRoutes;