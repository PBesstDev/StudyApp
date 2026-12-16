// Returns true when a table name is unsafe or is the protected users table.
export default function badName(dbName) {
  return !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(dbName || '') || dbName.toLowerCase() === 'users';
}