import {  model, Schema } from "mongoose";
import type { ProductDetails } from "./tracker.type.js";

const ProductSchema = new Schema<ProductDetails>({
    owner : {
        type : Schema.Types.ObjectId,
        ref : 'User',
        required : false
    },
    productId : {
        type : String,
        required : false,
    },
    productUrl : {
        type : String,
        required : true
    },
    productName : {
        type : String,
        required : true
    },
    productPrice : {
        type : Number,
        required : true
    },
    productImg : {
        type : String,
        required : true
    },
    productRatings : {
        type : Number,
        required : true
    },
    productTotalRatings : {
        type : Number,
        required : true
    },
    productDiscount : {
        type : String,
        default : null

    },
    productIsavailable : {
        type : String,
        default : null
    },
    productPriceHistory : [
        {
            price : {
                type : Number,
                required : true
            },
            date : {
                type : Date,
                default : Date.now
            }
            
        }
    ],
    productPlatform : {
        type : String,
        enum : ["amazon", "flipkart"],
        required : true    
    },
    alert : {
        enabled : { type: Boolean, default: false },
        targetPrice : { type: Number, default: null },
        userId : { type: Schema.Types.ObjectId, ref: 'User', required: false }
    }

 }, {timestamps : true})

// Compound index to ensure a user can only track a specific product once
ProductSchema.index({ productId: 1, productPlatform: 1, owner: 1 }, { unique: true });

// Attempt to drop the old index if it exists (to fix the persistence issue)
// This is a safe-guard for the migration
try {
    const ProductModel = model<ProductDetails>("Product", ProductSchema);
    ProductModel.collection.dropIndex('productId_1_productPlatform_1').catch(() => {
        // Index might not exist, which is fine
    });
} catch (e) {
    // Ignore errors during model compilation/index dropping
}

export const ProductModel = model<ProductDetails>("Product", ProductSchema);