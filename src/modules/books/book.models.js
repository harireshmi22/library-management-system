import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200,
        },

        author: {
            type: String,
            required: true,
            trim: true,
            maxlength: 120,
        },

        isbn: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        category: {
            type: String,
            required: true,
            trim: true,
        },

        description: {
            type: String,
            default: "",
            maxlength: 2000,
        },

        publisher: {
            type: String,
            default: "",
        },

        publishedYear: {
            type: Number,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

export const Book = mongoose.model("Book", bookSchema);