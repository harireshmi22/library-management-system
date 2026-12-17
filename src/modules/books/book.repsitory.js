export class BookRepository {
    constructor(bookModel) {
        this.bookModel = bookModel;
    }

    async create(bookData) {
        return this.bookModel.create(bookData);
    }


    async findAll({
        page = 1,
        limit = 10,
        search = "",
        category,
        sortBy = "createdAt",
        order = "desc"
    }) {
        const filter = {};
        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { author: { $regex: search, $options: "i" } },
                { isbn: { $regex: search, $options: "i" } },
            ]
        }

        if (category) {
            filter.category = category;
        }

        const skip = {
            [sortBy]: order === "asc" ? 1 : -1,
            _id: 1,
        };

        const [books, total] = await Promise.all([
            this.bookModel
                .find(filter)
                .sort(sort)
                .skip(skip)
                .limit(limit)
                .lean(),

            this.bookModel.countDocuments(filter),
        ])

        return {
            books,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            }
        }
    }

    async findById(id) {
        return this.bookModel.findById(id);
    }

    async findByISBN(isbn) {
        return this.bookModel.findOne({ isbn });
    }

    async updateById(id, updateData) {
        return this.bookModel.findByIdAndUpdate(id, updateData, {
            new: true,
            runValidators: true
        })
    }

    async deleteById(id) {
        return this.bookModel.findByIdAndDelete(id);
    }
}

