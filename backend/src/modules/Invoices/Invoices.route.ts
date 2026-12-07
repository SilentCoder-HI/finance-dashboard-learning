import { verifyJwt, type AuthenticatedRequest } from "@/middleware/verifyJWT.js";
import { Customer } from "@/model/customer.js";
import { Invoice } from "@/model/invoice.js";
import { Router, type Response } from "express";

const routerInvoices = Router();


routerInvoices.get("/", verifyJwt, async (req: AuthenticatedRequest, res: Response) => {
    const companyId = req.user?.companyId
    if (!companyId) {
        return res.status(400).json({ message: "Company ID missing in token payload" });
    }
    try {
        const page = Math.max(1, parseInt(req.query.page as string) || 1);
        const limit = Math.max(1, parseInt(req.query.limit as string) || 20);
        const skip = (page - 1) * limit;
        const [
            all_invoice,
            totalInvoice,
            revenueStats,
            all_customer_length,
        ] = await Promise.all([
            Invoice.find({ companyId })
                .sort({ issueDate: -1, _id: -1 })
                .skip(skip)
                .limit(limit)
                .select("invoiceNumber customerId description customerName amount paidAmount status issueDate dueDate")
                .lean(),
            Invoice.countDocuments({ companyId }),
            Invoice.aggregate([
                { $match: { companyId } },
                { $group: { _id: null, totalRevenue: { $sum: "$amount" } } },
            ]),
            Customer.countDocuments({ companyId }),
        ]);

        if (all_invoice.length === 0) {
            return res.status(400).json({ message: "No Invoices Found" });
        }
        res.json({
            Message: "Users fetched successfully",
            RevenueStats: revenueStats,
            TotalInvoice: totalInvoice,
            Invoice: all_invoice,
            Customer: all_customer_length
        })
    } catch (error) {
        res.json({ message: error })
    }
});

routerInvoices.put('/:id/status', verifyJwt, async (req: AuthenticatedRequest, res: Response) => {
    const invoice = req.params?.id;
    const { status } = req.body
    try {
        const updatedInvoice = await Invoice.findByIdAndUpdate(
            invoice,
            { status },
            { returnDocument: 'after' }
        )
        if (!updatedInvoice) {
            return res.status(404).json({ message: 'User not found' });
        }

        return res.status(200).json({
            message: 'Invoice status updated successfully',
            user: updatedInvoice,
        });

    }
    catch (Error) {

    }
})
routerInvoices.put('/:id/payment', verifyJwt, async (req: AuthenticatedRequest, res: Response) => {
    const invoice = req.params?.id;
    const { paidAmount } = req.body
    try {
        const updatedInvoice = await Invoice.findByIdAndUpdate(
            invoice,
            { paidAmount },
            { returnDocument: 'after' }
        )
        if (!updatedInvoice) {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(200).json({
            message: 'Invoice Payment updated successfully',
            user: updatedInvoice,
        });
    }
    catch (e) {
        console.log(e)
    }

})

routerInvoices.put('/:id/update', verifyJwt, async (req: AuthenticatedRequest, res: Response) => {
    const invoice = req.params?.id;
    const { paidDate, status } = req.body
    try {
        const updatedInvoice = await Invoice.findByIdAndUpdate(
            invoice,
            { paidDate, status },
            { returnDocument: 'after' }
        )
        if (!updatedInvoice) {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(200).json({
            message: 'Invoice updated successfully',
            user: updatedInvoice,
        });
    }
    catch (e) {
        console.log(e)
    }
})

routerInvoices.delete('/:id', verifyJwt, async (req: AuthenticatedRequest, res: Response) => {
    const invoiceId = req.params?.id;

    try {
        const deletedInvoice = await Invoice.findByIdAndDelete(invoiceId);

        if (!deletedInvoice) {
            return res.status(404).json({
                success: false,
                message: 'Invoice not found',
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Invoice deleted successfully',
            data: deletedInvoice,
        });
    } catch (error) {
        console.error('Error deleting invoice:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error while deleting invoice',
        });
    }
});






export default routerInvoices;
