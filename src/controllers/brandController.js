const Brand = require('../models/Brand');
const logger = require('../config/logger');

class BrandController {
  // Create new brand (Admin only)
  async createBrand(req, res, next) {
    try {
      const {
        name,
        description,
        blogDescription,
        logo,
        bannerImage,
        website,
        email,
        phone,
        address,
        socialLinks,
        isActive,
      } = req.body;

      // Check if brand already exists
      const existingBrand = await Brand.findOne({ name });
      if (existingBrand) {
        return res.status(400).json({
          success: false,
          message: 'Brand with this name already exists',
        });
      }

      // Create brand
      const brand = await Brand.create({
        name,
        description,
        blogDescription,
        logo,
        bannerImage,
        website,
        email,
        phone,
        address,
        socialLinks,
        isActive,
        addedBy: req.user.id,
      });

      logger.info(`Brand created: ${brand.name} by ${req.user.email}`);

      res.status(201).json({
        success: true,
        message: 'Brand created successfully',
        data: {
          brand,
        },
      });
    } catch (error) {
      logger.error('Create brand controller error:', error);
      next(error);
    }
  }

  // Get all brands (Public)
  async getAllBrands(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const skip = (page - 1) * limit;
      const {
        search,
        isActive,
        sortBy = 'name',
        sortOrder = 'asc',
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

      // Sort options
      const sortOptions = {};
      sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

      // Get brands with pagination
      const brands = await Brand.find(query)
        .populate('addedBy', 'name email')
        .sort(sortOptions)
        .skip(skip)
        .limit(limit);

      // Get total count for pagination
      const total = await Brand.countDocuments(query);

      res.status(200).json({
        success: true,
        data: {
          brands,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit),
            total,
            limit,
          },
        },
      });
    } catch (error) {
      logger.error('Get all brands controller error:', error);
      next(error);
    }
  }

  // Get single brand by ID (Public)
  async getBrandById(req, res, next) {
    try {
      const { id } = req.params;

      const brand = await Brand.findById(id)
        .populate('addedBy', 'name email');

      if (!brand) {
        return res.status(404).json({
          success: false,
          message: 'Brand not found',
        });
      }

      res.status(200).json({
        success: true,
        data: {
          brand,
        },
      });
    } catch (error) {
      logger.error('Get brand by ID controller error:', error);
      next(error);
    }
  }

  // Get brand by slug (Public)
  async getBrandBySlug(req, res, next) {
    try {
      const { slug } = req.params;

      const brand = await Brand.findOne({ slug })
        .populate('addedBy', 'name email');

      if (!brand) {
        return res.status(404).json({
          success: false,
          message: 'Brand not found',
        });
      }

      res.status(200).json({
        success: true,
        data: {
          brand,
        },
      });
    } catch (error) {
      logger.error('Get brand by slug controller error:', error);
      next(error);
    }
  }

  // Update brand (Admin only)
  async updateBrand(req, res, next) {
    try {
      const { id } = req.params;
      const {
        name,
        description,
        blogDescription,
        logo,
        bannerImage,
        website,
        email,
        phone,
        address,
        socialLinks,
        isActive,
      } = req.body;

      // Find brand
      const brand = await Brand.findById(id);

      if (!brand) {
        return res.status(404).json({
          success: false,
          message: 'Brand not found',
        });
      }

      // Check if name is being changed and if it already exists
      if (name && name !== brand.name) {
        const existingBrand = await Brand.findOne({ name });
        if (existingBrand) {
          return res.status(400).json({
            success: false,
            message: 'Brand with this name already exists',
          });
        }
      }

      // Update fields
      if (name) brand.name = name;
      if (description !== undefined) brand.description = description;
      if (blogDescription !== undefined) brand.blogDescription = blogDescription;
      if (logo !== undefined) brand.logo = logo;
      if (bannerImage !== undefined) brand.bannerImage = bannerImage;
      if (website !== undefined) brand.website = website;
      if (email !== undefined) brand.email = email;
      if (phone !== undefined) brand.phone = phone;
      if (address !== undefined) brand.address = address;
      if (socialLinks !== undefined) brand.socialLinks = socialLinks;
      if (isActive !== undefined) brand.isActive = isActive;

      await brand.save();

      logger.info(`Brand updated: ${brand.name} by ${req.user.email}`);

      res.status(200).json({
        success: true,
        message: 'Brand updated successfully',
        data: {
          brand,
        },
      });
    } catch (error) {
      logger.error('Update brand controller error:', error);
      next(error);
    }
  }

  // Delete brand (Admin only - soft delete)
  async deleteBrand(req, res, next) {
    try {
      const { id } = req.params;

      const brand = await Brand.findById(id);

      if (!brand) {
        return res.status(404).json({
          success: false,
          message: 'Brand not found',
        });
      }

      // Soft delete by setting isActive to false
      brand.isActive = false;
      await brand.save();

      logger.info(`Brand deleted (soft): ${brand.name} by ${req.user.email}`);

      res.status(200).json({
        success: true,
        message: 'Brand deleted successfully',
      });
    } catch (error) {
      logger.error('Delete brand controller error:', error);
      next(error);
    }
  }

  // Hard delete brand (Admin only - permanent delete)
  async hardDeleteBrand(req, res, next) {
    try {
      const { id } = req.params;

      const brand = await Brand.findById(id);

      if (!brand) {
        return res.status(404).json({
          success: false,
          message: 'Brand not found',
        });
      }

      // Check if brand has products
      const Product = require('../models/Product');
      const productCount = await Product.countDocuments({ brandId: id });

      if (productCount > 0) {
        return res.status(400).json({
          success: false,
          message: `Cannot delete brand. It has ${productCount} associated products. Please delete or reassign the products first.`,
        });
      }

      await Brand.findByIdAndDelete(id);

      logger.info(`Brand permanently deleted: ${brand.name} by ${req.user.email}`);

      res.status(200).json({
        success: true,
        message: 'Brand permanently deleted',
      });
    } catch (error) {
      logger.error('Hard delete brand controller error:', error);
      next(error);
    }
  }

  // Get brand statistics (Admin only)
  async getBrandStats(req, res, next) {
    try {
      const totalBrands = await Brand.countDocuments();
      const activeBrands = await Brand.countDocuments({ isActive: true });
      const inactiveBrands = await Brand.countDocuments({ isActive: false });

      // Get brands with product counts
      const Product = require('../models/Product');
      const brandProductCounts = await Product.aggregate([
        {
          $group: {
            _id: '$brandId',
            productCount: { $sum: 1 },
          },
        },
        {
          $lookup: {
            from: 'brands',
            localField: '_id',
            foreignField: '_id',
            as: 'brand',
          },
        },
        {
          $unwind: '$brand',
        },
        {
          $project: {
            brandName: '$brand.name',
            brandSlug: '$brand.slug',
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

      res.status(200).json({
        success: true,
        data: {
          totalBrands,
          activeBrands,
          inactiveBrands,
          topBrandsByProducts: brandProductCounts,
        },
      });
    } catch (error) {
      logger.error('Get brand stats controller error:', error);
      next(error);
    }
  }

  // Restore deleted brand (Admin only)
  async restoreBrand(req, res, next) {
    try {
      const { id } = req.params;

      const brand = await Brand.findById(id);

      if (!brand) {
        return res.status(404).json({
          success: false,
          message: 'Brand not found',
        });
      }

      if (brand.isActive) {
        return res.status(400).json({
          success: false,
          message: 'Brand is already active',
        });
      }

      brand.isActive = true;
      await brand.save();

      logger.info(`Brand restored: ${brand.name} by ${req.user.email}`);

      res.status(200).json({
        success: true,
        message: 'Brand restored successfully',
        data: {
          brand,
        },
      });
    } catch (error) {
      logger.error('Restore brand controller error:', error);
      next(error);
    }
  }
}

module.exports = new BrandController();

