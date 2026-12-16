import jwt from "jsonwebtoken";

const adminAuth = async (req, res, next) => {
  try {
    const { token } = req.headers;

    if (!token) {
      return res.status(401).json({ success: false, message: "Not Authorized, Login Again" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // The admin JWT token contains the email. We check if it matches the configured ADMIN_EMAIL.
    if (decoded.email !== process.env.ADMIN_EMAIL) {
      return res.status(403).json({ success: false, message: "Access Denied, Not Authorized" });
    }

    next();
  } catch (error) {
    console.error("Admin Auth Middleware Error:", error.message);
    res.status(401).json({ success: false, message: "Session expired, please login again" });
  }
};

export default adminAuth;
