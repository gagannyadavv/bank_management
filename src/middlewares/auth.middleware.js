import { userModel } from "../models/user.models.js";
import jwt from "jsonwebtoken";
import { tokenBlackListModel } from "../models/blacklist.model.js";


// =========================
// NORMAL AUTH
// =========================
async function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            message: "Token missing"
        });
    }
    const token = authHeader.split(" ")[1];
    const isBlacklisted = await tokenBlackListModel.findOne({ token })

    if (isBlacklisted) {
        return res.status(401).json({
            message: "Unauthorized access, token is invalid"
        })
    }

    

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // ✅ HANDLE BOTH id & userId
        const userId = decoded.userId || decoded.id;

        if (!userId) {
            return res.status(401).json({
                message: "Invalid token payload"
            });
        }

        const user = await userModel.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        req.user = user;
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid token"
        });
    }
}


// =========================
// SYSTEM USER AUTH
// =========================
async function authSystemUserMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            message: "Token missing"
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // ✅ SAME FIX HERE ALSO
        const userId = decoded.userId || decoded.id;

        if (!userId) {
            return res.status(401).json({
                message: "Invalid token payload"
            });
        }

        const user = await userModel
            .findById(userId)
            .select("+systemUser");

        console.log("Decoded:", decoded);
        console.log("User:", user);
        console.log("systemUser:", user?.systemUser);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (!user.systemUser) {
            return res.status(403).json({
                message: "Not a system user"
            });
        }

        req.user = user;
        next();

    } catch (error) {
        console.log("JWT ERROR:", error.message);

        return res.status(401).json({
            message: "Invalid token"
        });
    }
}

export { authMiddleware, authSystemUserMiddleware };