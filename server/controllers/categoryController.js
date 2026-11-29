const ServiceCategory = require('../models/ServiceCategory');
const { isDBConnected } = require('../config/db');
const { demoStore, newId } = require('../seed/demoStore');

exports.getCategories = async (req, res) => {
  try {
    if (isDBConnected()) {
      const categories = await ServiceCategory.find({ isActive: true }).sort({ createdAt: 1 });
      return res.json({ categories });
    }
    return res.json({ categories: demoStore.categories.filter((c) => c.isActive !== false) });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load categories.', error: err.message });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { name, icon, description, baseMinPrice, baseMaxPrice } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ message: 'Category name is required.' });
    const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');

    if (isDBConnected()) {
      if (await ServiceCategory.findOne({ slug })) return res.status(409).json({ message: 'Category already exists.' });
      const category = await ServiceCategory.create({ name: name.trim(), slug, icon: icon || 'Wrench', description: description || '', baseMinPrice: Number(baseMinPrice) || 350, baseMaxPrice: Number(baseMaxPrice) || 850 });
      return res.status(201).json({ category });
    }

    if (demoStore.categories.find((c) => c.slug === slug)) return res.status(409).json({ message: 'Category already exists.' });
    const category = { _id: newId(), name: name.trim(), slug, icon: icon || 'Wrench', description: description || '', baseMinPrice: Number(baseMinPrice) || 350, baseMaxPrice: Number(baseMaxPrice) || 850, isActive: true, createdAt: new Date().toISOString() };
    demoStore.categories.push(category);
    return res.status(201).json({ category });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create category.', error: err.message });
  }
};

