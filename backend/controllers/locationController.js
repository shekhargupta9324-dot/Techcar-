import axios from 'axios';

const OSM_HEADERS = { 'User-Agent': 'Techcar-App/1.0' };
const MAX_QUERY_LEN = 80;

export const getLocationServices = async (req, res) => {
  try {
    const { type, pincode, lat, lng } = req.query;

    if (typeof type !== 'string' || !type.trim() || type.trim().length > MAX_QUERY_LEN) {
      return res.status(400).json({ success: false, message: 'A valid service type is required.' });
    }

    let locationQuery = '';
    if (typeof pincode === 'string' && pincode.trim()) {
      if (pincode.trim().length > MAX_QUERY_LEN) {
        return res.status(400).json({ success: false, message: 'Location query is too long.' });
      }
      locationQuery = pincode.trim();
    } else if (lat !== undefined && lng !== undefined) {
      const latNum = Number(lat);
      const lngNum = Number(lng);
      if (!Number.isFinite(latNum) || !Number.isFinite(lngNum) || latNum < -90 || latNum > 90 || lngNum < -180 || lngNum > 180) {
        return res.status(400).json({ success: false, message: 'Invalid coordinates.' });
      }
      locationQuery = `${latNum},${lngNum}`;
    } else {
      return res.status(400).json({ success: false, message: 'Provide a pincode/city or coordinates.' });
    }

    const searchQuery = `${type.trim()} ${locationQuery}`;
    const apiUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchQuery)}&format=json&limit=15&countrycodes=in`;
    const mapRes = await axios.get(apiUrl, { headers: OSM_HEADERS, timeout: 8000 });
    const resultsData = Array.isArray(mapRes.data) ? mapRes.data : [];

    if (resultsData.length === 0) {
      return res.json({
        success: true,
        data: [],
        message: 'No matching centers found for this area.',
      });
    }

    const formattedResults = resultsData.map((place) => {
      const parts = String(place.display_name || '').split(',');
      return {
        name: parts[0] || place.display_name,
        address: place.display_name,
        maps_link: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.lat},${place.lon}`)}`,
      };
    });

    return res.json({ success: true, data: formattedResults });
  } catch (error) {
    console.error('Location lookup error:', error.message);
    return res.status(502).json({ success: false, message: 'Could not reach the maps service right now.' });
  }
};

