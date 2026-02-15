module.exports.isLoggedIn = (req,res,next) =>{
    if (!req.isAuthenticated()) {
      req.session.redirectUrl = req.originalUrl;
      req.flash("error", "you must be logged in to do any-work in the  listing");
      return res.redirect("/login");
    }
    next();
};

module.exports.saveRedirectUrl = (req,res,next) =>{
  if(req.session.redirectUrl){//this fn is for post login page
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
};