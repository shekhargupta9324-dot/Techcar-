// Custom middleware (optional)
const customMiddleware = () => (next) => (action) => {
  return next(action);
};

export default customMiddleware;
