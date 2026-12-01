import mongoose from 'mongoose';

const blogSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 180 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  excerpt: { type: String, required: true, trim: true, maxlength: 320 },
  content: { type: String, required: true },
  category: { type: String, trim: true, default: 'Recycling' },
  author: { type: String, trim: true, default: 'Waste Care Links' },
  coverImage: { type: String, required: true },
  coverImageAlt: { type: String, trim: true, default: '' },
  status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  publishedAt: { type: Date, default: null },
  seo: {
    metaTitle: { type: String, trim: true, maxlength: 70, default: '' },
    metaDescription: { type: String, trim: true, maxlength: 170, default: '' },
    keywords: [{ type: String, trim: true }],
    canonicalUrl: { type: String, trim: true, default: '' },
    ogTitle: { type: String, trim: true, default: '' },
    ogDescription: { type: String, trim: true, default: '' },
    robots: { type: String, enum: ['index,follow', 'noindex,nofollow'], default: 'index,follow' }
  }
}, { timestamps: true });

export default mongoose.model('Blog', blogSchema);
