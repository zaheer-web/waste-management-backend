export function errorHandler(err, req, res, next) {
  console.error(err);
  if (err.name === 'MulterError') return res.status(400).json({ success:false, message: err.code === 'LIMIT_FILE_SIZE' ? 'Cover image must be 5MB or smaller.' : err.message });
  if (err.message?.startsWith('Only JPG')) return res.status(400).json({success:false,message:err.message});
  if (err.code === 11000) return res.status(409).json({success:false,message:'A blog with this slug already exists.'});
  res.status(err.status || 500).json({ success:false, message: process.env.NODE_ENV === 'production' ? 'Something went wrong.' : err.message || 'Internal server error' });
}
