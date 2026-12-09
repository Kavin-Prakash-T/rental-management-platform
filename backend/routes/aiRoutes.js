import { Router } from "express";
import { handleChat, handleAdminChat } from "../controllers/aiController.js";
import { sanitizeChatInput } from "../middlewares/aiMiddleware.js";
import authenticate from "../middlewares/authMiddleware.js";
import validate from "../middlewares/validateMiddleware.js";
import {
  chatMessageSchema,
  adminChatMessageSchema,
} from "../validators/aiValidator.js";

const router = Router();

router.post(
  "/chat",
  sanitizeChatInput,
  validate({ body: chatMessageSchema }),
  handleChat
);

router.post(
  "/admin/chat",
  authenticate,
  sanitizeChatInput,
  validate({ body: adminChatMessageSchema }),
  handleAdminChat
);

export default router;
