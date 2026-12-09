export const sanitizeChatInput = (req, _res, next) => {
  if (req.body && typeof req.body.message === "string") {
    req.body.message = req.body.message.trim();
  }
  next();
};
