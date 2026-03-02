import Order from "../models/Order.js";

export const createOrder = async (req, res) => {
  try {
    const { items, totalAmount, restaurantId, restaurantName } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: "Order items are required" });
    }

    if (typeof totalAmount !== "number" || totalAmount < 0) {
      return res.status(400).json({ success: false, message: "Valid totalAmount is required" });
    }

    const order = await Order.create({
      userId: req.user.id,
      items,
      totalAmount,
      ...(restaurantId != null && { restaurantId }),
      ...(restaurantName != null && { restaurantName }),
    });

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      order,
    });
  } catch (err) {
    console.error("Create order error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getOrdersByUser = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.json({ success: true, orders });
  } catch (err) {
    console.error("Get user orders error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getOrdersForDeliveryPartner = async (req, res) => {
  try {
    const orders = await Order.find({ deliveryPartnerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate("userId", "name email");
    return res.json({ success: true, orders });
  } catch (err) {
    console.error("Get delivery orders error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getAvailableOrdersForDelivery = async (req, res) => {
  try {
    const orders = await Order.find({
      deliveryPartnerId: null,
      status: { $in: ["Pending", "Confirmed"] },
    })
      .sort({ createdAt: -1 })
      .populate("userId", "name email");
    return res.json({ success: true, orders });
  } catch (err) {
    console.error("Get available orders error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const assignOrderToSelf = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findOne({
      _id: id,
      deliveryPartnerId: null,
      status: { $in: ["Pending", "Confirmed"] },
    });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found or already assigned" });
    }
    order.deliveryPartnerId = req.user.id;
    order.status = "Out for Delivery";
    await order.save();
    return res.json({
      success: true,
      message: "Order assigned to you",
      order,
    });
  } catch (err) {
    console.error("Assign order error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findOne({ _id: id, userId: req.user.id });

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    return res.json({ success: true, order });
  } catch (err) {
    console.error("Get order error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = ["Pending", "Confirmed", "Out for Delivery", "Delivered"];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid order status" });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    if (req.user.role === "Delivery Partner") {
      if (order.deliveryPartnerId?.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: "Not assigned to you" });
      }
      if (status !== "Delivered") {
        return res.status(400).json({ success: false, message: "Delivery partners can only mark as Delivered" });
      }
    }

    order.status = status;
    await order.save();

    return res.json({
      success: true,
      message: "Order status updated successfully",
      order,
    });
  } catch (err) {
    console.error("Update order status error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findOneAndDelete({ _id: id, userId: req.user.id });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    return res.json({ success: true, message: "Order deleted successfully" });
  } catch (err) {
    console.error("Delete order error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

