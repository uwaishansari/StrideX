import Subscriber from "../models/subscriberModel.js";

// @desc    Add a newsletter subscriber
// @route   POST /api/subscriber/add
export const addSubscriber = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.json({ success: false, message: "Please provide an email address" });
    }

    const exists = await Subscriber.findOne({ email: email.toLowerCase().trim() });
    if (exists) {
      return res.json({ success: false, message: "This email is already subscribed" });
    }

    const subscriber = new Subscriber({
      email: email.toLowerCase().trim(),
      date: Date.now()
    });

    await subscriber.save();
    res.json({ success: true, message: "Subscribed successfully!" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// @desc    List all newsletter subscribers
// @route   GET /api/subscriber/list
export const listSubscribers = async (req, res) => {
  try {
    const subscribers = await Subscriber.find({}).sort({ date: -1 });
    res.json({ success: true, subscribers });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// @desc    Remove a newsletter subscriber
// @route   POST /api/subscriber/remove
export const removeSubscriber = async (req, res) => {
  try {
    const subscriberId = req.body.subscriberId || req.body.id;
    if (!subscriberId) {
      return res.json({ success: false, message: "Subscriber ID is required" });
    }

    await Subscriber.findByIdAndDelete(subscriberId);
    res.json({ success: true, message: "Subscriber removed successfully" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
