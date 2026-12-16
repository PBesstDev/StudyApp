const PROTECTED_TABLES = [
  'users', 
];

export default function protectTables(req, res, next) {
  const dbName = (req.body.dbName || '').toLowerCase();
  if (PROTECTED_TABLES.includes(dbName) && !req.session.isAdmin) {
    return res.status(403).json({ error: `${dbName} is protected and can't be changed` });
  }
  next();
}