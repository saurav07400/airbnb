const Listing = require("../models/listing.js");
const { defaultImageUrl } = require("../config/constant.js");


module.exports.index = async (req, res) => {
  // read search params (query string)
  const deleted = req.query.deleted === "true";
  const allListings = await Listing.find({});
  res.render("listings/index.ejs", { allListings, deleted });
};

module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({ path: "reviews", populate: { path: "author" } })
    .populate("owner");
  if (!listing) {
    //if wrong listing is called that is not present in the listing now
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  }
  res.render("listings/show.ejs", { listing });
};

module.exports.createListing = async (req, res) => {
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

  let url = req.file.path;
  let filename = req.file.filename;

  if (!req.body.Listing?.image?.url) {
    req.body.image = {
      url: defaultImageUrl,
    };
  }

  //console.log(req.body);
  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  newListing.image = {url,filename}
  await newListing.save();
  req.flash("success", "New Listing Created!");
  res.redirect("/listings");
};

module.exports.editListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  //console.log(listing)
  if (!listing) {
    //if wrong listing is called that is not present in the listing now
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  } 
  let originalImageUrl = listing.image.url;
  originalImageUrl = originalImageUrl.replace(
    "/upload",
    "/upload/h_200,w_160",
  );
  res.render("listings/edit.ejs", { listing, originalImageUrl });
};

module.exports.updateListing = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

  if(typeof req.file !== "undefined"){
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };
    await listing.save();
  }

  req.flash("success", "Listing Updated!");
  res.redirect(`/listings/${id}`);
};

module.exports.deleteListing = async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  req.flash("success", "Listing Deleted!");
  res.redirect("/listings?deleted=true");
};