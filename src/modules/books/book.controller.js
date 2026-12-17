
/**
 * Controller HTTP requests aur response handle karega 

 */

import { asyncHandler } from "../../utils/asyncHandler";


export class BookController {
    constructor(bookService) {
        this.bookService = bookService;
    }

    createBook = asyncHandler(async (req, res) => {
        const book = await this.bookService.createBook(req.body);

        res.status(201).json({
            success: true,
            message: "Book created successfully",
            data: book,
        })
    })

    getAllBooks = asyncHandler(async (req, res) => {
        const result = await this.bookService.getAllBooks(req.query);

        res.status(200).json({
            success: true,
            message: "Book fetched successfully",
            data: result.books,
            pagination: result.pagination,
        })
    })

    getBookById = asyncHandler(async (req, res) => {
        const book = await this.bookService.getBookById(req.params.id);

        res.status(200).json({
            success: true,
            data: book,
        })
    })

    updateBook = asyncHandler(async (req, res) => {
        const book = await this.bookService.updateBook(req.params.id, req.body);

        res.status(200).json({
            success: true,
            message: "Book updated successfully",
            data: book
        })
    })

    deleteBook = asyncHandler(async (req, res) => {
        await this.bookService.deleteBook(req.params.id);

        res.status(200).json({
            success: true,
            message: "Book deleted successfully",
        })
    })
}