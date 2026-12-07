import { model, Schema, Types } from "mongoose";

const refreshSessionSchema = new Schema(
	{
		userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
		tokenHash: { type: String, required: true, unique: true },
		familyId: { type: String, required: true, index: true },
		expiresAt: { type: Date, required: true },
		revokedAt: { type: Date, default: null },
		replacedByTokenHash: { type: String, default: null },
	},
	{ timestamps: true }
);

refreshSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export interface RefreshSessionRecord {
	_id: Types.ObjectId;
	userId: Types.ObjectId;
	tokenHash: string;
	familyId: string;
	expiresAt: Date;
	revokedAt: Date | null;
	replacedByTokenHash: string | null;
}

export const RefreshSession = model("RefreshSession", refreshSessionSchema);
