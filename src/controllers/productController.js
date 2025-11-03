const Product = require('../models/Product');
const Brand = require('../models/Brand');
const Category = require('../models/Category');
const logger = require('../config/logger');

class ProductController {
  // Create new product (Admin only)
  async createProduct(req, res, next) {
    try {
      const {
        name,
        sku,
        brandId,
        categoryId,
        categoryIds,
        type,
        images,
        thumbnail,
        video,
        shortDescription,
        description,
        longDescription,
        ingredients,
        howToUse,
        skinType,
        benefits,
        countryOfOrigin,
        price,
        discountPrice,
        discountPercent,
        stock,
        seoTitle,
        seoDescription,
        metaKeywords,
        tags,
        isFeatured,
        isActive,
      } = req.body;

      // Check if SKU already exists
      const existingSKU = await Product.findOne({ sku });
      if (existingSKU) {
        return res.status(400).json({
          success: false,
          message: 'Product with this SKU already exists',
        });
      }

      // Verify brand exists
      const brand = await Brand.findById(brandId);
      if (!brand) {
        return res.status(404).json({
          success: false,
          message: 'Brand not found',
        });
      }

      // Handle category IDs (support both single and multiple)
      let primaryCategoryId = categoryId;
      let allCategoryIds = categoryIds || [];
      
      // If using legacy single categoryId, add it to the array
      if (categoryId && (!categoryIds || categoryIds.length === 0)) {
        allCategoryIds = [categoryId];
      }
      
      // If using multiple categoryIds, set primary category
      if (categoryIds && categoryIds.length > 0) {
        primaryCategoryId = categoryIds[0]; // First category is primary
      }

      // Verify all categories exist
      const categories = await Category.find({ _id: { $in: allCategoryIds } });
      if (categories.length !== allCategoryIds.length) {
        return res.status(404).json({
          success: false,
          message: 'One or more categories not found',
        });
      }

      // Get primary category for backward compatibility
      const primaryCategory = categories[0];
      const categoryNames = categories.map(c => c.name);

      // Create product with auto-populated brand and category names
      const product = await Product.create({
        name,
        sku,
        brand: brand.name,
        brandId,
        category: primaryCategory.name,
        categoryId: primaryCategoryId,
        categories: categoryNames,
        categoryIds: allCategoryIds,
        type,
        images,
        thumbnail,
        video,
        shortDescription,
        description,
        longDescription,
        ingredients,
        howToUse,
        skinType,
        benefits,
        countryOfOrigin,
        price,
        discountPrice,
        discountPercent,
        stock,
        seoTitle,
        seoDescription,
        metaKeywords,
        tags,
        isFeatured,
        isActive,
        createdBy: req.user.id,
      });

      logger.info(`Product created: ${product.name} (${product.sku}) by ${req.user.email}`);

      res.status(201).json({
        success: true,
        message: 'Product created successfully',
        data: {
          product,
        },
      });
    } catch (error) {
      logger.error('Create product controller error:', error);
      next(error);
    }
  }

  // Get all products (Public)
  async getAllProducts(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const skip = (page - 1) * limit;
      
      const {
        search,
        brandId,
        categoryId,
        categoryIds,
        minPrice,
        maxPrice,
        skinType,
        isActive,
        isFeatured,
        isNewArrival,
        isBestSeller,
        inStock,
        sortBy = 'createdAt',
        sortOrder = 'desc',
      } = req.query;

      // Build query
      const query = {};

      // Add search filter
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { shortDescription: { $regex: search, $options: 'i' } },
          { tags: { $in: [new RegExp(search, 'i')] } },
        ];
      }

      // Add filters
      if (brandId) query.brandId = brandId;
      
      // Handle category filters (supports both single and multiple categories)
      if (categoryIds) {
        // Filter by multiple categories (match ANY of the provided categories)
        query.categoryIds = { $in: Array.isArray(categoryIds) ? categoryIds : [categoryIds] };
      } else if (categoryId) {
        // Legacy: filter by single category
        query.$or = [
          { categoryId: categoryId },
          { categoryIds: categoryId }
        ];
      }
      if (skinType) query.skinType = { $in: [skinType] };
      if (isActive !== undefined) query.isActive = isActive === 'true';
      if (isFeatured !== undefined) query.isFeatured = isFeatured === 'true';
      if (isNewArrival !== undefined) query.isNewArrival = isNewArrival === 'true';
      if (isBestSeller !== undefined) query.isBestSeller = isBestSeller === 'true';
      if (inStock !== undefined) query.inStock = inStock === 'true';

      // Price range filter
      if (minPrice || maxPrice) {
        query.price = {};
        if (minPrice) query.price.$gte = parseFloat(minPrice);
        if (maxPrice) query.price.$lte = parseFloat(maxPrice);
      }

      // Sort options
      const sortOptions = {};
      sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

      // Get products with pagination
      const products = await Product.find(query)
        .populate('brandId', 'name slug logo')
        .populate('categoryId', 'name slug')
        .populate('categoryIds', 'name slug parentCategory')
        .populate('createdBy', 'name email')
        .sort(sortOptions)
        .skip(skip)
        .limit(limit);

      // Get total count for pagination
      const total = await Product.countDocuments(query);

      res.status(200).json({
        success: true,
        data: {
          products,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit),
            total,
            limit,
          },
        },
      });
    } catch (error) {
      logger.error('Get all products controller error:', error);
      next(error);
    }
  }

  // Get single product by ID (Public)
  async getProductById(req, res, next) {
    try {
      const { id } = req.params;

      const product = await Product.findById(id)
        .populate('brandId', 'name slug logo website')
        .populate('categoryId', 'name slug parentCategory')
        .populate('categoryIds', 'name slug parentCategory')
        .populate('createdBy', 'name email');

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        });
      }

      res.status(200).json({
        success: true,
        data: {
          product,
        },
      });
    } catch (error) {
      logger.error('Get product by ID controller error:', error);
      next(error);
    }
  }

  // Get product by slug (Public)
  async getProductBySlug(req, res, next) {
    try {
      const { slug } = req.params;

      const product = await Product.findOne({ slug })
        .populate('brandId', 'name slug logo website')
        .populate('categoryId', 'name slug parentCategory')
        .populate('categoryIds', 'name slug parentCategory')
        .populate('createdBy', 'name email');

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        });
      }

      res.status(200).json({
        success: true,
        data: {
          product,
        },
      });
    } catch (error) {
      logger.error('Get product by slug controller error:', error);
      next(error);
    }
  }

  // Get featured products (Public)
  async getFeaturedProducts(req, res, next) {
    try {
      const limit = parseInt(req.query.limit) || 10;

      const products = await Product.find({ isFeatured: true, isActive: true, inStock: true })
        .populate('brandId', 'name slug logo')
        .populate('categoryId', 'name slug')
        .populate('categoryIds', 'name slug')
        .sort({ createdAt: -1 })
        .limit(limit);

      res.status(200).json({
        success: true,
        data: {
          products,
          total: products.length,
        },
      });
    } catch (error) {
      logger.error('Get featured products controller error:', error);
      next(error);
    }
  }

  // Get new arrivals (Public)
  async getNewArrivals(req, res, next) {
    try {
      const limit = parseInt(req.query.limit) || 10;

      const products = await Product.find({ isNewArrival: true, isActive: true })
        .populate('brandId', 'name slug logo')
        .populate('categoryId', 'name slug')
        .populate('categoryIds', 'name slug')
        .sort({ createdAt: -1 })
        .limit(limit);

      res.status(200).json({
        success: true,
        data: {
          products,
          total: products.length,
        },
      });
    } catch (error) {
      logger.error('Get new arrivals controller error:', error);
      next(error);
    }
  }

  // Get best sellers (Public) - Real-time based on actual sales
  async getBestSellers(req, res, next) {
    try {
      const limit = parseInt(req.query.limit) || 5;

      // Get products sorted by actual sold count (real-time from orders)
      const products = await Product.find({ isActive: true, inStock: true })
        .populate('brandId', 'name slug logo')
        .populate('categoryId', 'name slug')
        .populate('categoryIds', 'name slug')
        .sort({ sold: -1 }) // Sort by actual sales count
        .limit(limit)
        .select('name slug sku price discountPrice images thumbnail shortDescription sold averageRating totalReviews inStock stock brandId categoryId categoryIds');

      res.status(200).json({
        success: true,
        data: {
          products,
          total: products.length,
        },
      });
    } catch (error) {
      logger.error('Get best sellers controller error:', error);
      next(error);
    }
  }

  // Get products by brand (Public)
  async getProductsByBrand(req, res, next) {
    try {
      const { brandId } = req.params;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const skip = (page - 1) * limit;

      const brand = await Brand.findById(brandId);
      if (!brand) {
        return res.status(404).json({
          success: false,
          message: 'Brand not found',
        });
      }

      const products = await Product.find({ brandId, isActive: true })
        .populate('categoryId', 'name slug')
        .populate('categoryIds', 'name slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await Product.countDocuments({ brandId, isActive: true });

      res.status(200).json({
        success: true,
        data: {
          brand: {
            _id: brand._id,
            name: brand.name,
            slug: brand.slug,
          },
          products,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit),
            total,
            limit,
          },
        },
      });
    } catch (error) {
      logger.error('Get products by brand controller error:', error);
      next(error);
    }
  }

  // Get products by category (Public)
  async getProductsByCategory(req, res, next) {
    try {
      const { categoryId } = req.params;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const skip = (page - 1) * limit;

      const category = await Category.findById(categoryId);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found',
        });
      }

      // Find products that have this category (either primary or in the array)
      const products = await Product.find({ 
        isActive: true,
        $or: [
          { categoryId: categoryId },
          { categoryIds: categoryId }
        ]
      })
        .populate('brandId', 'name slug logo')
        .populate('categoryId', 'name slug')
        .populate('categoryIds', 'name slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await Product.countDocuments({ 
        isActive: true,
        $or: [
          { categoryId: categoryId },
          { categoryIds: categoryId }
        ]
      });

      res.status(200).json({
        success: true,
        data: {
          category: {
            _id: category._id,
            name: category.name,
            slug: category.slug,
          },
          products,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit),
            total,
            limit,
          },
        },
      });
    } catch (error) {
      logger.error('Get products by category controller error:', error);
      next(error);
    }
  }

  // Update product (Admin only)
  async updateProduct(req, res, next) {
    try {
      const { id } = req.params;
      const updateData = { ...req.body };

      const product = await Product.findById(id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        });
      }

      // Check if SKU is being changed and if it already exists
      if (updateData.sku && updateData.sku !== product.sku) {
        const existingSKU = await Product.findOne({ sku: updateData.sku });
        if (existingSKU) {
          return res.status(400).json({
            success: false,
            message: 'Product with this SKU already exists',
          });
        }
      }

      // If brandId is being changed, verify it exists and update brand name
      if (updateData.brandId && updateData.brandId !== product.brandId.toString()) {
        const brand = await Brand.findById(updateData.brandId);
        if (!brand) {
          return res.status(404).json({
            success: false,
            message: 'Brand not found',
          });
        }
        updateData.brand = brand.name;
      }

      // Handle category updates (supports both single and multiple)
      if (updateData.categoryIds || updateData.categoryId) {
        let allCategoryIds = updateData.categoryIds || [];
        
        // If using legacy single categoryId, handle accordingly
        if (updateData.categoryId) {
          if (allCategoryIds.length === 0) {
            allCategoryIds = [updateData.categoryId];
          }
        }
        
        // Verify all categories exist
        const categories = await Category.find({ _id: { $in: allCategoryIds } });
        if (categories.length !== allCategoryIds.length) {
          return res.status(404).json({
            success: false,
            message: 'One or more categories not found',
          });
        }
        
        // Update category data
        updateData.categoryId = allCategoryIds[0]; // Primary category
        updateData.category = categories[0].name;
        updateData.categories = categories.map(c => c.name);
        updateData.categoryIds = allCategoryIds;
      }

      // Update product
      const updatedProduct = await Product.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      )
        .populate('brandId', 'name slug logo')
        .populate('categoryId', 'name slug')
        .populate('categoryIds', 'name slug')
        .populate('createdBy', 'name email');

      logger.info(`Product updated: ${updatedProduct.name} (${updatedProduct.sku}) by ${req.user.email}`);

      res.status(200).json({
        success: true,
        message: 'Product updated successfully',
        data: {
          product: updatedProduct,
        },
      });
    } catch (error) {
      logger.error('Update product controller error:', error);
      next(error);
    }
  }

  // Delete product (Admin only - permanent)
  async deleteProduct(req, res, next) {
    try {
      const { id } = req.params;

      const product = await Product.findById(id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        });
      }

      await Product.findByIdAndDelete(id);

      logger.info(`Product deleted: ${product.name} (${product.sku}) by ${req.user.email}`);

      res.status(200).json({
        success: true,
        message: 'Product deleted permanently',
      });
    } catch (error) {
      logger.error('Delete product controller error:', error);
      next(error);
    }
  }

  // Deactivate product (Admin only - soft delete)
  async deactivateProduct(req, res, next) {
    try {
      const { id } = req.params;

      const product = await Product.findById(id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        });
      }

      if (!product.isActive) {
        return res.status(400).json({
          success: false,
          message: 'Product is already inactive',
        });
      }

      product.isActive = false;
      await product.save();

      logger.info(`Product deactivated: ${product.name} (${product.sku}) by ${req.user.email}`);

      res.status(200).json({
        success: true,
        message: 'Product deactivated successfully',
        data: {
          product,
        },
      });
    } catch (error) {
      logger.error('Deactivate product controller error:', error);
      next(error);
    }
  }

  // Restore product (Admin only)
  async restoreProduct(req, res, next) {
    try {
      const { id } = req.params;

      const product = await Product.findById(id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        });
      }

      if (product.isActive) {
        return res.status(400).json({
          success: false,
          message: 'Product is already active',
        });
      }

      product.isActive = true;
      await product.save();

      logger.info(`Product restored: ${product.name} (${product.sku}) by ${req.user.email}`);

      res.status(200).json({
        success: true,
        message: 'Product restored successfully',
        data: {
          product,
        },
      });
    } catch (error) {
      logger.error('Restore product controller error:', error);
      next(error);
    }
  }

  // Update stock (Admin only)
  async updateStock(req, res, next) {
    try {
      const { id } = req.params;
      const { stock } = req.body;

      if (stock === undefined || stock < 0) {
        return res.status(400).json({
          success: false,
          message: 'Valid stock quantity is required',
        });
      }

      const product = await Product.findById(id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        });
      }

      product.stock = stock;
      await product.save();

      logger.info(`Stock updated for ${product.name}: ${stock} units by ${req.user.email}`);

      res.status(200).json({
        success: true,
        message: 'Stock updated successfully',
        data: {
          product: {
            _id: product._id,
            name: product.name,
            sku: product.sku,
            stock: product.stock,
            inStock: product.inStock,
          },
        },
      });
    } catch (error) {
      logger.error('Update stock controller error:', error);
      next(error);
    }
  }

  // Get product statistics (Public)
  async getProductStats(req, res, next) {
    try {
      const totalProducts = await Product.countDocuments();
      const activeProducts = await Product.countDocuments({ isActive: true });
      const inactiveProducts = await Product.countDocuments({ isActive: false });
      const inStockProducts = await Product.countDocuments({ inStock: true });
      const outOfStockProducts = await Product.countDocuments({ inStock: false });
      const featuredProducts = await Product.countDocuments({ isFeatured: true });
      const newArrivals = await Product.countDocuments({ isNewArrival: true });
      const bestSellers = await Product.countDocuments({ isBestSeller: true });

      // Price range
      const priceStats = await Product.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: null,
            minPrice: { $min: '$price' },
            maxPrice: { $max: '$price' },
            avgPrice: { $avg: '$price' },
          },
        },
      ]);

      // Top selling products
      const topSelling = await Product.find({ isActive: true })
        .sort({ sold: -1 })
        .limit(5)
        .select('name sku sold price thumbnail')
        .populate('brandId', 'name');

      res.status(200).json({
        success: true,
        data: {
          totalProducts,
          activeProducts,
          inactiveProducts,
          inStockProducts,
          outOfStockProducts,
          featuredProducts,
          newArrivals,
          bestSellers,
          priceRange: priceStats[0] || { minPrice: 0, maxPrice: 0, avgPrice: 0 },
          topSelling,
        },
      });
    } catch (error) {
      logger.error('Get product stats controller error:', error);
      next(error);
    }
  }

  // Update best sellers (Admin only)
  async updateBestSellers(req, res, next) {
    try {
      await Product.updateBestSellers();

      const bestSellers = await Product.find({ isBestSeller: true })
        .select('name sku sold')
        .populate('brandId', 'name');

      logger.info(`Best sellers updated by ${req.user.email}`);

      res.status(200).json({
        success: true,
        message: 'Best sellers updated successfully',
        data: {
          bestSellers,
          total: bestSellers.length,
        },
      });
    } catch (error) {
      logger.error('Update best sellers controller error:', error);
      next(error);
    }
  }
}

module.exports = new ProductController();

