
// Service mein bussiness logic likhenge 

import { ApiError } from "../../utils/ApiError";

export class BookService {
    constructor(bookRepository) {
        this.bookRepository = bookRepository;
    }


    async createBook(bookData) {
        const existingBook = await this.bookRepository.findByISBN(bookData.isbn);

        if (existingBook) throw new ApiError(409, "Book with this ISBN already exists");

        return this.bookRepository.create(bookData);
    }

    async getAllBooks(query) {
        return this.bookRepository.findAll(query);
    }

    async getBookById(id) {
        const book = await this.bookRepository.findById(id);

        if (!book) throw new ApiError(404, "Book not found");

        return book
    }

    async updateBook(id, updateData) {
        const existingBook = await this.bookRepository.findById(id);

        if (!existingBook) throw new ApiError(404, "Book not found");

        if (updateData.isbn && updateData.isbn !== existingBook.isbn) {

            const duplicate = await this.bookRepository.findByISBN(updateData.isbn)
        }

        if (duplicate) throw new ApiError(409, "Book with this ISBN already exists");

        return this.bookRepository.updateById(id, updateData)
    }


    async deleteBook(id) {
        const book = await this.bookRepository.deleteById(id);

        if (!book) throw new ApiError(404, "Book not found");

        return { message: "Book deleted Successfully" }
    }
}


/**
 ** Service ke andar ke bussiness rules:  
 
 * Duplicate ISBN allowed nhi 
 * Non-existing book update nhi hogi 
 * Non-existing book delete nhi hogi 
 * 
 * is seperation se testing easier hoti hai 
 */