import { transactionModel } from "../models/transaction.model.js";
import { ledgerModel } from "../models/ledger.model.js";
import { accountModel } from "../models/account.model.js";
import mongoose from "mongoose";


// =========================
// CREATE NORMAL TRANSACTION
// =========================
async function createTransaction(req, res) {
    const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

    // 1. Validate request
    if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            message: "All fields are required!!"
        });
    }

    // 2. Check accounts
    const fromUserAccount = await accountModel.findById(fromAccount);
    const toUserAccount = await accountModel.findById(toAccount);

    if (!fromUserAccount || !toUserAccount) {
        return res.status(400).json({
            message: "Invalid fromAccount or toAccount!!"
        });
    }

    // 3. Idempotency (FULL tutor logic)
    const existingTxn = await transactionModel.findOne({ idempotencyKey });

    if (existingTxn) {
        if (existingTxn.status === "COMPLETED") {
            return res.status(200).json({
                message: "Transaction already processed",
                transaction: existingTxn
            });
        }

        if (existingTxn.status === "PENDING") {
            return res.status(200).json({
                message: "Transaction is still processing"
            });
        }

        if (existingTxn.status === "FAILED") {
            return res.status(500).json({
                message: "Transaction failed, retry"
            });
        }

        if (existingTxn.status === "REVERSED") {
            return res.status(500).json({
                message: "Transaction reversed, retry"
            });
        }
    }

    // 4. Check account status
    if (fromUserAccount.status !== "Active" || toUserAccount.status !== "Active") {
        return res.status(400).json({
            message: "Accounts must be ACTIVE"
        });
    }

    // 5. Check balance
    const balance = await fromUserAccount.getBalance();

    if (balance < amount) {
        return res.status(400).json({
            message: `Insufficient balance: ${balance}`
        });
    }

    let txn;
    let session;

    try {
        // 6. Start session
        session = await mongoose.startSession();
        session.startTransaction();

        // 7. Create transaction (PENDING)
        const transaction = await transactionModel.create([{
            fromAccount,
            toAccount,
            amount,
            idempotencyKey,
            status: "PENDING"
        }], { session });

        txn = transaction[0];

        // 8. Debit entry
        await ledgerModel.create([{
            account: fromAccount,
            transaction: txn._id,
            amount,
            type: "DEBIT"
        }], { session });

        // (Tutor delay simulation)
        await new Promise(resolve => setTimeout(resolve, 15000));

        // 9. Credit entry
        await ledgerModel.create([{
            account: toAccount,
            transaction: txn._id,
            amount,
            type: "CREDIT"
        }], { session });

        // 10. Mark completed
        await transactionModel.findByIdAndUpdate(
            txn._id,
            { status: "COMPLETED" },
            { session }
        );

        await session.commitTransaction();
        session.endSession();

    } catch (error) {

        // ✅ FIX: handle failure properly
        if (session) {
            await session.abortTransaction();
            session.endSession();
        }

        if (txn) {
            await transactionModel.findByIdAndUpdate(txn._id, {
                status: "FAILED"
            });
        }

        return res.status(400).json({
            message: "Transaction failed",
            error: error.message
        });
    }

    return res.status(201).json({
        message: "Transaction completed successfully",
        transaction: txn
    });
}



// ================================
// CREATE INITIAL (SYSTEM) TRANSACTION
// ================================
async function createInitialTransaction(req, res) {
    const { toUser, amount, idempotencyKey } = req.body;

    if (!toUser || !amount || !idempotencyKey) {
        return res.status(400).json({
            message: "All fields are required!!"
        });
    }

    // find receiver account
    const toUserAccount = await accountModel.findOne({
        user: toUser
    });

    if (!toUserAccount) {
        return res.status(400).json({
            message: "Receiver account not found!!"
        });
    }

    // system account
    const fromUserAccount = await accountModel.findOne({
        user: req.user._id
    });

    if (!fromUserAccount) {
        return res.status(400).json({
            message: "System account not found!!"
        });
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const transaction = new transactionModel({
            fromAccount: fromUserAccount._id,
            toAccount: toUserAccount._id,
            amount,
            idempotencyKey,
            status: "PENDING"
        });

        // Debit
        await ledgerModel.create([{
            account: fromUserAccount._id,
            transaction: transaction._id,
            amount,
            type: "Debit"
        }], { session });

        // Credit
        await ledgerModel.create([{
            account: toUserAccount._id,
            transaction: transaction._id,
            amount,
            type: "Credit"
        }], { session });

        transaction.status = "COMPLETED";
        await transaction.save({ session });

        await session.commitTransaction();
        session.endSession();

        return res.status(201).json({
            message: "Initial transaction successful",
            transaction
        });

    } catch (error) {
        await session.abortTransaction();
        session.endSession();

        return res.status(500).json({
            message: "Transaction failed",
            error: error.message
        });
    }
}

export { createTransaction, createInitialTransaction };