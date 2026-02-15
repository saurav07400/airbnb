const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const expressError = require("../utils/expressErr.js");
const {listingSchema} = require("../schema.js");//for server side validation
const Listing = require("../models/listing.js");
const {isLoggedIn} = require("../middleware.js");

//fn for server side validation
const validateListing  = ( req,res,next)=>{
    let {error} = listingSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map((el)=>el.message).join(",")
      throw new expressError(400, errMsg);
    }else{
        next();
    }
}

//index route
router.get("/",wrapAsync(async(req,res)=>{
    // read search params (query string)
    const deleted = req.query.deleted === 'true'; 
    const allListings = await Listing.find({})
    res.render("listings/index.ejs",{allListings,deleted})
}))

//new Route
router.get("/new",isLoggedIn,(req,res) =>{
    res.render("listings/new.ejs");
})

//show route
router.get("/:id",wrapAsync(async(req,res)=>{
    let {id} = req.params;
    const listing =await Listing.findById(id).populate("reviews").populate("owner");
    if(!listing){ //if wrong listing is called that is not present in the listing now
        req.flash("error", "Listing you requested for does not exist!");
       return res.redirect("/listings");
    }
    res.render("listings/show.ejs",{listing});
}))

//create route
router.post(
  "/",
  isLoggedIn,
  validateListing,
  wrapAsync(async (req, res) => {
    // if(!req.body.listing){
    //     throw new expressError(400,"send valid data for listing");
    // }
    // if (!newListing.title) {
    //   throw new expressError(400, "Title is missing!");
    // }
    // if(!newListing.description){
    //     throw new expressError(400, "Description is missing!");
    // }
    // if (!newListing.location) {
    //   throw new expressError(400, "Location is missing");
    // }
    const newListing = new Listing(req.body.listing);
    await newListing.save();
    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
  }),
);

//edit route
router.get(
  "/:id/edit",
  isLoggedIn,
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
      //if wrong listing is called that is not present in the listing now
      req.flash("error", "Listing you requested for does not exist!");
      res.redirect("/listings");
    } else res.render("listings/edit.ejs", { listing });
  }),
);

//update route
router.put(
  "/:id",
  isLoggedIn,
  validateListing,
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndUpdate(id, { ...req.body.listing });
    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
  }),
);

//delete Route
router.delete(
  "/:id",
  isLoggedIn,
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings?deleted=true");
  }),
);

module.exports = router;