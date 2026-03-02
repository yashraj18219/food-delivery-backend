import Address from "../models/Address.js";

export const createAddress = async (req, res) => {
  try {
    const { street, city, state, pincode, landmark } = req.body;

    if (!street?.trim() || !city?.trim() || !state?.trim() || !pincode?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Street, city, state and pincode are required",
      });
    }

    const address = await Address.create({
      userId: req.user.id,
      street: street.trim(),
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim(),
      ...(landmark != null && { landmark: String(landmark).trim() }),
    });

    return res.status(201).json({
      success: true,
      message: "Address saved successfully",
      address,
    });
  } catch (err) {
    console.error("Create address error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getAddressesByUser = async (req, res) => {
  try {
    const addresses = await Address.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.json({ success: true, addresses });
  } catch (err) {
    console.error("Get addresses error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const updateAddress = async (req, res) => {
  try {
    const { id } = req.params;
    const { street, city, state, pincode, landmark } = req.body;

    const address = await Address.findOne({ _id: id, userId: req.user.id });
    if (!address) {
      return res.status(404).json({ success: false, message: "Address not found" });
    }

    if (street != null) address.street = String(street).trim();
    if (city != null) address.city = String(city).trim();
    if (state != null) address.state = String(state).trim();
    if (pincode != null) address.pincode = String(pincode).trim();
    if (landmark != null) address.landmark = String(landmark).trim();
    await address.save();

    return res.json({
      success: true,
      message: "Address updated successfully",
      address,
    });
  } catch (err) {
    console.error("Update address error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const deleteAddress = async (req, res) => {
  try {
    const { id } = req.params;
    const address = await Address.findOneAndDelete({ _id: id, userId: req.user.id });
    if (!address) {
      return res.status(404).json({ success: false, message: "Address not found" });
    }
    return res.json({ success: true, message: "Address deleted successfully" });
  } catch (err) {
    console.error("Delete address error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};
