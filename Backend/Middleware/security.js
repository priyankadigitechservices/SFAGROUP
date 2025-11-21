const mongoSanitize = (req, res, next) => {
  const sanitize = (obj) => {
    if (obj instanceof Object) {
      for (const key in obj) {
        if (/^\$/.test(key)) {
          delete obj[key];
        } else {
          sanitize(obj[key]);
        }
      }
    }
  };

  if (req.body) sanitize(req.body);
  if (req.params) sanitize(req.params);
  
  // req.query is often read-only in Express 5, so we try-catch
  try {
    if (req.query) sanitize(req.query);
  } catch (error) {
    // Ignore error if query is immutable
  }

  next();
};

module.exports = { mongoSanitize };
