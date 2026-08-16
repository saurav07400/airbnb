const Joi = require("joi");

module.exports.listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().required(),
    description: Joi.string().required(),
    location: Joi.string().required(),
    country: Joi.string(),
    price: Joi.number().required().min(0),
    //image: Joi.string().allow("",null).optional(),
    image: Joi.object({
      filename: Joi.string().default("listingimage"),
      url: Joi.string().uri().allow("", null),
    }).optional(),
  }).required(),
});

// image: Joi.object({
//   filename: Joi.string().required().default("listingimage"),
//   url: Joi.string()
//     .required()
//     .uri()
//     .default(
//       "https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b?auto=format&fit=crop&w=800&q=60",
//     ),
// });

module.exports.reviewSchema = Joi.object({
  review: Joi.object({
   
    rating: Joi.number().required().min(1).max(5),
    comment: Joi.string().required(),
  }).required(),
}); 