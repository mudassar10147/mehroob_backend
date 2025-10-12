const Category = require('../models/Category');
const logger = require('../config/logger');

class CategoryController {
  // Create new category (Admin only)
  // Can create both main categories (parentCategory: null) and subcategories (parentCategory: ObjectId)
  async createCategory(req, res, next) {
    try {
      const {
        name,
        description,
        blogText,
        parentCategory,
        image,
        seoTitle,
        seoDescription,
        metaKeywords,
        isActive,
      } = req.body;

      // Check if category already exists
      const existingCategory = await Category.findOne({ name });
      if (existingCategory) {
        return res.status(400).json({
          success: false,
          message: 'Category with this name already exists',
        });
      }

      // If parentCategory is provided, verify it exists
      if (parentCategory) {
        const parentExists = await Category.findById(parentCategory);
        if (!parentExists) {
          return res.status(404).json({
            success: false,
            message: 'Parent category not found',
          });
        }
      }

      // Create category
      const category = await Category.create({
        name,
        description,
        blogText,
        parentCategory: parentCategory || null,
        image,
        seoTitle,
        seoDescription,
        metaKeywords,
        isActive,
        addedBy: req.user.id,
      });

      // Populate parent if it exists
      await category.populate('parentCategory', 'name slug');

      const categoryType = category.parentCategory ? 'Subcategory' : 'Main category';
      logger.info(`${categoryType} created: ${category.name} by ${req.user.email}`);

      res.status(201).json({
        success: true,
        message: `${categoryType} created successfully`,
        data: {
          category,
        },
      });
    } catch (error) {
      logger.error('Create category controller error:', error);
      next(error);
    }
  }

  // Get all categories (Public)
  // Returns hierarchical structure with subcategories
  async getAllCategories(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 50;
      const skip = (page - 1) * limit;
      const {
        search,
        isActive,
        parentCategory,
        sortBy = 'name',
        sortOrder = 'asc',
        includeSubcategories = 'true',
      } = req.query;

      // Build query
      const query = {};

      // Add search filter
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
        ];
      }

      // Add active filter
      if (isActive !== undefined) {
        query.isActive = isActive === 'true';
      }

      // Filter by parent category (if specified)
      if (parentCategory !== undefined) {
        query.parentCategory = parentCategory === 'null' ? null : parentCategory;
      }

      // Sort options
      const sortOptions = {};
      sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

      // Get categories with pagination
      let categoriesQuery = Category.find(query)
        .populate('addedBy', 'name email')
        .populate('parentCategory', 'name slug')
        .sort(sortOptions)
        .skip(skip)
        .limit(limit);

      // Include subcategories if requested
      if (includeSubcategories === 'true') {
        categoriesQuery = categoriesQuery.populate('subcategories');
      }

      const categories = await categoriesQuery;

      // Get total count for pagination
      const total = await Category.countDocuments(query);

      res.status(200).json({
        success: true,
        data: {
          categories,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit),
            total,
            limit,
          },
        },
      });
    } catch (error) {
      logger.error('Get all categories controller error:', error);
      next(error);
    }
  }

  // Get only main categories (parentCategory: null) (Public)
  async getMainCategories(req, res, next) {
    try {
      const {
        isActive,
        includeSubcategories = 'true',
      } = req.query;

      const query = { parentCategory: null };

      if (isActive !== undefined) {
        query.isActive = isActive === 'true';
      }

      let categoriesQuery = Category.find(query)
        .populate('addedBy', 'name email')
        .sort({ name: 1 });

      // Include subcategories if requested
      if (includeSubcategories === 'true') {
        categoriesQuery = categoriesQuery.populate({
          path: 'subcategories',
          match: isActive !== undefined ? { isActive: isActive === 'true' } : {},
          populate: {
            path: 'subcategories', // Nested subcategories
          },
        });
      }

      const categories = await categoriesQuery;

      res.status(200).json({
        success: true,
        data: {
          categories,
          total: categories.length,
        },
      });
    } catch (error) {
      logger.error('Get main categories controller error:', error);
      next(error);
    }
  }

  // Get subcategories of a specific category (Public)
  async getSubcategories(req, res, next) {
    try {
      const { id } = req.params;
      const { isActive } = req.query;

      // Verify parent category exists
      const parentCategory = await Category.findById(id);
      if (!parentCategory) {
        return res.status(404).json({
          success: false,
          message: 'Parent category not found',
        });
      }

      const query = { parentCategory: id };

      if (isActive !== undefined) {
        query.isActive = isActive === 'true';
      }

      const subcategories = await Category.find(query)
        .populate('addedBy', 'name email')
        .sort({ name: 1 });

      res.status(200).json({
        success: true,
        data: {
          parentCategory: {
            _id: parentCategory._id,
            name: parentCategory.name,
            slug: parentCategory.slug,
          },
          subcategories,
          total: subcategories.length,
        },
      });
    } catch (error) {
      logger.error('Get subcategories controller error:', error);
      next(error);
    }
  }

  // Get single category by ID (Public)
  async getCategoryById(req, res, next) {
    try {
      const { id } = req.params;

      const category = await Category.findById(id)
        .populate('addedBy', 'name email')
        .populate('parentCategory', 'name slug')
        .populate('subcategories');

      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found',
        });
      }

      res.status(200).json({
        success: true,
        data: {
          category,
        },
      });
    } catch (error) {
      logger.error('Get category by ID controller error:', error);
      next(error);
    }
  }

  // Get category by slug (Public)
  async getCategoryBySlug(req, res, next) {
    try {
      const { slug } = req.params;

      const category = await Category.findOne({ slug })
        .populate('addedBy', 'name email')
        .populate('parentCategory', 'name slug')
        .populate('subcategories');

      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found',
        });
      }

      res.status(200).json({
        success: true,
        data: {
          category,
        },
      });
    } catch (error) {
      logger.error('Get category by slug controller error:', error);
      next(error);
    }
  }

  // Update category (Admin only)
  async updateCategory(req, res, next) {
    try {
      const { id } = req.params;
      const {
        name,
        description,
        blogText,
        parentCategory,
        image,
        seoTitle,
        seoDescription,
        metaKeywords,
        isActive,
      } = req.body;

      // Find category
      const category = await Category.findById(id);

      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found',
        });
      }

      // Check if name is being changed and if it already exists
      if (name && name !== category.name) {
        const existingCategory = await Category.findOne({ name });
        if (existingCategory) {
          return res.status(400).json({
            success: false,
            message: 'Category with this name already exists',
          });
        }
      }

      // If changing parentCategory, verify it exists and prevent circular reference
      if (parentCategory !== undefined && parentCategory !== category.parentCategory?.toString()) {
        if (parentCategory) {
          // Check if parent exists
          const parentExists = await Category.findById(parentCategory);
          if (!parentExists) {
            return res.status(404).json({
              success: false,
              message: 'Parent category not found',
            });
          }

          // Prevent setting a category as its own parent or creating circular references
          if (parentCategory === id) {
            return res.status(400).json({
              success: false,
              message: 'A category cannot be its own parent',
            });
          }

          // Check if the new parent is a subcategory of this category (prevent circular reference)
          const isCircular = await this.checkCircularReference(id, parentCategory);
          if (isCircular) {
            return res.status(400).json({
              success: false,
              message: 'Cannot create circular category reference',
            });
          }
        }
        category.parentCategory = parentCategory || null;
      }

      // Update fields
      if (name) category.name = name;
      if (description !== undefined) category.description = description;
      if (blogText !== undefined) category.blogText = blogText;
      if (image !== undefined) category.image = image;
      if (seoTitle !== undefined) category.seoTitle = seoTitle;
      if (seoDescription !== undefined) category.seoDescription = seoDescription;
      if (metaKeywords !== undefined) category.metaKeywords = metaKeywords;
      if (isActive !== undefined) category.isActive = isActive;

      await category.save();
      await category.populate('parentCategory', 'name slug');

      logger.info(`Category updated: ${category.name} by ${req.user.email}`);

      res.status(200).json({
        success: true,
        message: 'Category updated successfully',
        data: {
          category,
        },
      });
    } catch (error) {
      logger.error('Update category controller error:', error);
      next(error);
    }
  }

  // Helper method to check circular reference
  async checkCircularReference(categoryId, newParentId) {
    let currentParent = newParentId;

    // Traverse up the parent chain
    while (currentParent) {
      if (currentParent.toString() === categoryId.toString()) {
        return true; // Circular reference found
      }

      const parent = await Category.findById(currentParent);
      if (!parent) break;

      currentParent = parent.parentCategory;
    }

    return false;
  }

  // Delete category (Admin only - PERMANENT delete)
  async deleteCategory(req, res, next) {
    try {
      const { id } = req.params;

      const category = await Category.findById(id);

      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found',
        });
      }

      // Check if category has subcategories
      const subcategoriesCount = await Category.countDocuments({ parentCategory: id });
      if (subcategoriesCount > 0) {
        return res.status(400).json({
          success: false,
          message: `Cannot delete category. It has ${subcategoriesCount} subcategories. Please delete or reassign them first.`,
        });
      }

      // Check if category has products (if Product model exists)
      try {
        const Product = require('../models/Product');
        const productCount = await Product.countDocuments({ categoryId: id });

        if (productCount > 0) {
          return res.status(400).json({
            success: false,
            message: `Cannot delete category. It has ${productCount} associated products. Please delete or reassign the products first.`,
          });
        }
      } catch (err) {
        // Product model doesn't exist yet, skip this check
      }

      await Category.findByIdAndDelete(id);

      logger.info(`Category permanently deleted: ${category.name} by ${req.user.email}`);

      res.status(200).json({
        success: true,
        message: 'Category deleted permanently',
      });
    } catch (error) {
      logger.error('Delete category controller error:', error);
      next(error);
    }
  }

  // Soft delete category (Admin only - deactivate)
  async softDeleteCategory(req, res, next) {
    try {
      const { id } = req.params;

      const category = await Category.findById(id);

      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found',
        });
      }

      if (!category.isActive) {
        return res.status(400).json({
          success: false,
          message: 'Category is already inactive',
        });
      }

      // Soft delete by setting isActive to false
      category.isActive = false;
      await category.save();

      logger.info(`Category soft deleted: ${category.name} by ${req.user.email}`);

      res.status(200).json({
        success: true,
        message: 'Category deactivated successfully',
        data: {
          category,
        },
      });
    } catch (error) {
      logger.error('Soft delete category controller error:', error);
      next(error);
    }
  }

  // Restore deleted category (Admin only)
  async restoreCategory(req, res, next) {
    try {
      const { id } = req.params;

      const category = await Category.findById(id);

      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found',
        });
      }

      if (category.isActive) {
        return res.status(400).json({
          success: false,
          message: 'Category is already active',
        });
      }

      category.isActive = true;
      await category.save();

      logger.info(`Category restored: ${category.name} by ${req.user.email}`);

      res.status(200).json({
        success: true,
        message: 'Category restored successfully',
        data: {
          category,
        },
      });
    } catch (error) {
      logger.error('Restore category controller error:', error);
      next(error);
    }
  }

  // Get category statistics (Public)
  async getCategoryStats(req, res, next) {
    try {
      const totalCategories = await Category.countDocuments();
      const activeCategories = await Category.countDocuments({ isActive: true });
      const inactiveCategories = await Category.countDocuments({ isActive: false });
      const mainCategories = await Category.countDocuments({ parentCategory: null });
      const subcategories = await Category.countDocuments({ parentCategory: { $ne: null } });

      // Get categories with product counts (if Product model exists)
      let categoryProductCounts = [];
      try {
        const Product = require('../models/Product');
        categoryProductCounts = await Product.aggregate([
          {
            $group: {
              _id: '$categoryId',
              productCount: { $sum: 1 },
            },
          },
          {
            $lookup: {
              from: 'categories',
              localField: '_id',
              foreignField: '_id',
              as: 'category',
            },
          },
          {
            $unwind: '$category',
          },
          {
            $project: {
              categoryName: '$category.name',
              categorySlug: '$category.slug',
              productCount: 1,
            },
          },
          {
            $sort: { productCount: -1 },
          },
          {
            $limit: 10,
          },
        ]);
      } catch (err) {
        // Product model doesn't exist yet
      }

      res.status(200).json({
        success: true,
        data: {
          totalCategories,
          activeCategories,
          inactiveCategories,
          mainCategories,
          subcategories,
          topCategoriesByProducts: categoryProductCounts,
        },
      });
    } catch (error) {
      logger.error('Get category stats controller error:', error);
      next(error);
    }
  }

  // Get category hierarchy (Public)
  // Returns complete tree structure
  async getCategoryHierarchy(req, res, next) {
    try {
      const { isActive } = req.query;

      const query = { parentCategory: null };

      if (isActive !== undefined) {
        query.isActive = isActive === 'true';
      }

      const buildHierarchy = async (categories) => {
        const result = [];

        for (const category of categories) {
          const subcategoryQuery = { parentCategory: category._id };
          if (isActive !== undefined) {
            subcategoryQuery.isActive = isActive === 'true';
          }

          const subcategories = await Category.find(subcategoryQuery).sort({ name: 1 });
          
          result.push({
            ...category.toObject(),
            subcategories: subcategories.length > 0 ? await buildHierarchy(subcategories) : [],
          });
        }

        return result;
      };

      const mainCategories = await Category.find(query).sort({ name: 1 });
      const hierarchy = await buildHierarchy(mainCategories);

      res.status(200).json({
        success: true,
        data: {
          hierarchy,
          totalMainCategories: mainCategories.length,
        },
      });
    } catch (error) {
      logger.error('Get category hierarchy controller error:', error);
      next(error);
    }
  }
}

module.exports = new CategoryController();


