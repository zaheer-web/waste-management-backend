import Blog from '../models/Blog.js';
import { slugify } from '../utils/slugify.js';

async function uniqueSlug(title, excludeId = null) {
  const base = slugify(title); let slug = base; let count = 2;
  while (await Blog.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) slug = `${base}-${count++}`;
  return slug;
}
function cleanPayload(body) {
  let seo = body.seo || {};
  if (typeof seo === 'string') { try { seo = JSON.parse(seo); } catch { seo = {}; } }
  return {
    title: String(body.title || '').trim(), excerpt: String(body.excerpt || '').trim(), content: String(body.content || '').trim(),
    category: String(body.category || 'Recycling').trim(), author: String(body.author || 'Waste Care Links').trim(),
    coverImageAlt: String(body.coverImageAlt || '').trim(), status: body.status === 'published' ? 'published' : 'draft',
    seo: { metaTitle: String(seo.metaTitle || '').trim(), metaDescription: String(seo.metaDescription || '').trim(),
      keywords: Array.isArray(seo.keywords) ? seo.keywords.map(x => String(x).trim()).filter(Boolean).slice(0, 15) : String(seo.keywords || '').split(',').map(x => x.trim()).filter(Boolean).slice(0,15),
      canonicalUrl: String(seo.canonicalUrl || '').trim(), ogTitle: String(seo.ogTitle || '').trim(), ogDescription: String(seo.ogDescription || '').trim(),
      robots: seo.robots === 'noindex,nofollow' ? 'noindex,nofollow' : 'index,follow' }
  };
}
export async function listPublished(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1), limit = Math.min(24, Math.max(1, Number(req.query.limit) || 9));
    const filter = { status: 'published' }; const [items, total] = await Promise.all([
      Blog.find(filter).select('-content').sort({ publishedAt: -1, createdAt: -1 }).skip((page-1)*limit).limit(limit).lean(), Blog.countDocuments(filter)
    ]);
    res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total/limit) } });
  } catch (e) { next(e); }
}
export async function getPublishedBySlug(req, res, next) {
  try { const item = await Blog.findOne({ slug: req.params.slug, status: 'published' }).lean(); if (!item) return res.status(404).json({ success:false, message:'Blog not found.' }); res.json({ success:true, data:item }); }
  catch(e) { next(e); }
}
export async function adminList(req, res, next) { try { const items = await Blog.find().sort({ updatedAt:-1 }).lean(); res.json({success:true,data:items}); } catch(e){next(e);} }
export async function createBlog(req, res, next) {
  try {
    const data = cleanPayload(req.body);
    if (!data.title || !data.excerpt || !data.content) return res.status(400).json({success:false,message:'Title, excerpt and content are required.'});
    if (!req.file && !req.body.coverImage) return res.status(400).json({success:false,message:'Please upload a cover image.'});
    data.slug = await uniqueSlug(data.title); data.coverImage = req.file ? `/uploads/blogs/${req.file.filename}` : req.body.coverImage;
    if (data.status === 'published') data.publishedAt = new Date();
    const item = await Blog.create(data); res.status(201).json({success:true,data:item,message:'Blog created successfully.'});
  } catch(e){next(e);}
}
export async function updateBlog(req, res, next) {
  try {
    const item = await Blog.findById(req.params.id); if (!item) return res.status(404).json({success:false,message:'Blog not found.'});
    const data = cleanPayload(req.body);
    if (!data.title || !data.excerpt || !data.content) return res.status(400).json({success:false,message:'Title, excerpt and content are required.'});
    if (data.title !== item.title) data.slug = await uniqueSlug(data.title, item._id);
    if (req.file) data.coverImage = `/uploads/blogs/${req.file.filename}`;
    if (req.body.coverImage && !req.file) data.coverImage = req.body.coverImage;
    if (data.status === 'published' && !item.publishedAt) data.publishedAt = new Date();
    item.set(data); await item.save(); res.json({success:true,data:item,message:'Blog updated successfully.'});
  } catch(e){next(e);}
}
export async function deleteBlog(req, res, next) { try { const item = await Blog.findByIdAndDelete(req.params.id); if(!item) return res.status(404).json({success:false,message:'Blog not found.'}); res.json({success:true,message:'Blog deleted.'}); } catch(e){next(e);} }
