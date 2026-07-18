import Loop from '../models/Loop.js';

// @desc    Get all loops (with filtering, search, pagination)
// @route   GET /api/loops
// @access  Public
export const getLoops = async (req, res) => {
  try {
    const { search, category, isActive, page = 1, limit = 10 } = req.query;
    
    // Build query
    const query = {};
    
    // Filtering
    if (category) query.category = category;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    
    // Search
    if (search) {
      query.$text = { $search: search };
    }

    // Pagination
    const skip = (page - 1) * limit;

    const loops = await Loop.find(query)
      .populate('creator', 'name avatar')
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const total = await Loop.countDocuments(query);

    res.status(200).json({
      success: true,
      count: loops.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: loops
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single loop
// @route   GET /api/loops/:id
// @access  Public
export const getLoop = async (req, res) => {
  try {
    const loop = await Loop.findById(req.params.id)
      .populate('creator', 'name avatar')
      .populate('participants', 'name avatar');

    if (!loop) {
      return res.status(404).json({ success: false, message: 'Loop not found' });
    }

    res.status(200).json({ success: true, data: loop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new loop
// @route   POST /api/loops
// @access  Private
export const createLoop = async (req, res) => {
  try {
    // Add user to req.body
    req.body.creator = req.user.id;
    // Creator automatically joins the loop
    req.body.participants = [req.user.id];

    const loop = await Loop.create(req.body);

    res.status(201).json({ success: true, data: loop });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update loop
// @route   PUT /api/loops/:id
// @access  Private
export const updateLoop = async (req, res) => {
  try {
    let loop = await Loop.findById(req.params.id);

    if (!loop) {
      return res.status(404).json({ success: false, message: 'Loop not found' });
    }

    // Make sure user is loop owner
    if (loop.creator.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'Not authorized to update this loop' });
    }

    loop = await Loop.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({ success: true, data: loop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete loop
// @route   DELETE /api/loops/:id
// @access  Private
export const deleteLoop = async (req, res) => {
  try {
    const loop = await Loop.findById(req.params.id);

    if (!loop) {
      return res.status(404).json({ success: false, message: 'Loop not found' });
    }

    // Make sure user is loop owner
    if (loop.creator.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this loop' });
    }

    await loop.deleteOne();

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Join a loop
// @route   PUT /api/loops/:id/join
// @access  Private
export const joinLoop = async (req, res) => {
  try {
    const loop = await Loop.findById(req.params.id);

    if (!loop) {
      return res.status(404).json({ success: false, message: 'Loop not found' });
    }

    if (loop.participants.includes(req.user.id)) {
      return res.status(400).json({ success: false, message: 'Already a participant' });
    }

    loop.participants.push(req.user.id);
    await loop.save();

    res.status(200).json({ success: true, data: loop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Leave a loop
// @route   PUT /api/loops/:id/leave
// @access  Private
export const leaveLoop = async (req, res) => {
  try {
    const loop = await Loop.findById(req.params.id);

    if (!loop) {
      return res.status(404).json({ success: false, message: 'Loop not found' });
    }

    if (!loop.participants.includes(req.user.id)) {
      return res.status(400).json({ success: false, message: 'Not a participant' });
    }

    loop.participants = loop.participants.filter(
      p => p.toString() !== req.user.id
    );
    await loop.save();

    res.status(200).json({ success: true, data: loop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
