const express = require("express");
const app = express();
const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync");
const ExpressError = require("./utils/ExpressError")
const {listingschema} = require("./schema.js")

const mongoose = require('mongoose');
const { expression } = require("joi");

main()
.then(()=>{
    console.log("Connected to DB");
})
.catch(err => console.log(err));

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wonderlust');
}
app.set("view engine","ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended : true}));
app.use(methodOverride("_method"));
app.engine('ejs',ejsMate);
app.use(express.static(path.join(__dirname,"public")));

app.get("/testlisting", wrapAsync(async (req,res)=>{
    let sampleListing = new Listing({
        title : "Aditya",
        description: "by the beach",
        price: 3990,
        location : "Jaipur",
        country: "India",
    });

    await sampleListing.save();
    console.log("sample list added");
    res.send("new list is added successfullly");
}))

app.listen(8080,()=>{
    console.log("running on port 8080")
})

app.get("/",(req,res)=>{
    res.send("Hi i am 8080");
})

const validateListing = (req,res,next)=>{
    let {error} = listingschema.validate(req.body);
    if(error){
        throw new ExpressError(404,error);
    }else{
        next();
    }
};

app.get("/listings",validateListing,wrapAsync(async (req,res)=>{
    const allListings = await Listing.find({});
    res.render("listings/index", { allListings });

}))

app.get("/listings/new", (req,res)=>{
    res.render("listings/new");
})

app.post("/listings",validateListing,wrapAsync(async (req,res)=>{

    let result = listingschema.validate(req.body);
    if(result.error){
        throw new ExpressError(404,result.error);
    }
    const newlisting = new Listing(req.body.listing);
    await newlisting.save();
    res.redirect("/listings");
}))

app.get("/listings/:id",validateListing, wrapAsync(async (req,res)=>{
    let {id} = req.params;
    const listing = await Listing.findById(id);
    res.render("listings/show",{listing});
}))

app.get("/listings/:id/edit", validateListing,wrapAsync(async(req,res)=>{
     let {id} = req.params;
    const listing = await Listing.findById(id);
    res.render("listings/edit",{listing});
}))

app.put("/listings/:id",validateListing,wrapAsync(async(req,res)=>{
     let {id} = req.params;
     await Listing.findByIdAndUpdate(id,{...req.body.listing});
     res.redirect(`/listings/${id}`);
}))

app.delete("/listings/:id",validateListing,wrapAsync(async(req,res)=>{
    let {id} = req.params;
     await Listing.findByIdAndDelete(id,{...req.body.listing});
     res.redirect("/listings");
}))

app.use((req, res, next) => {
    next(new ExpressError(404, "Page not found!"));
});

app.use((err,req,res,next)=>{
    let{statusCode = 500, message = "Something went wrong!"} = err;
    res.render("error.ejs",{message})
    // res.status(statusCode).send(message);
});