class ErrorHandler extends Error{
  constructor(message, statusCode){
    super(message);
    this.statusCode = statusCode;
  }
}

export const errorMiddleware = (err, req, res, next) => {
  err.message = err.message || "Internal Server Error";
  err.statusCode = err.statusCode || 500;

  // error code 11000 means: duplicate key
  if(err.code === 11000){
    const message = `Duplicate ${Object.keys(err.keyValue)} entered`;
    err = new ErrorHandler(message, 400);
  }

  if(err.name === "jsonWebTokenError"){
    const message = `Invalid JSON Web Token, please try again`;
    err = new ErrorHandler(message, 400);
  }

  if(err.name === "TokenExpiredError"){
    const message = `JSON Web Token has expired, please try again`;
    err = new ErrorHandler(message, 400);
  }

  if(err.name === "CastError"){
    const message = `Invalid ${err.path}: ${err.value}`;
    err = new ErrorHandler(message, 400);
  }
  // console.log(err);
  const errorMessage = err.errors 
    ? Object.values(err.errors)
      .map(error => error.message)
      .join(", ") 
    : err.message;

  return res.status(err.statusCode).json({
    success: false,
    message: errorMessage || "Internal Server Error"
  });
};

export default ErrorHandler;