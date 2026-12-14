const Joi = require('joi');
const Listing = require('./models/listing');

module.exports.listingschema = Joi.object({
    Listing : Joi.object({
        title : Joi.string().required(),
        description : Joi.string().required(),
        location : Joi.string().required(),
        price : Joi.number().required().min(0)
    }).required()
})