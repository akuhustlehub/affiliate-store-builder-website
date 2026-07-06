# Deployment Guide - Affiliate Store Builder Website

Complete guide for deploying the Affiliate Store Builder website to permanent, production-ready hosting.

## Deployment Options

### Option 1: Netlify (Recommended - Free Tier Available)

**Pros**: Free tier, automatic SSL, continuous deployment, CDN included

**Steps**:

1. Create account at [netlify.com](https://netlify.com)
2. Click "New site from Git" or drag and drop folder
3. Configure build settings:
   - Build command: (leave empty for static site)
   - Publish directory: `.`
4. Click Deploy
5. Configure custom domain in Site Settings

**Custom Domain**:
1. Go to Site Settings → Domain Management
2. Click "Add custom domain"
3. Follow DNS configuration instructions
4. Wait for SSL certificate (automatic)

### Option 2: Vercel (Free Tier Available)

**Pros**: Excellent performance, automatic deployments, built-in analytics

**Steps**:

1. Create account at [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import Git repository or upload folder
4. Vercel auto-detects static site
5. Click Deploy
6. Add custom domain in Project Settings

### Option 3: GitHub Pages (Free)

**Pros**: Free, integrated with GitHub, automatic deployments

**Steps**:

1. Create GitHub repository
2. Push files to `main` branch
3. Go to Settings → Pages
4. Select "Deploy from a branch"
5. Choose `main` branch
6. Wait for deployment
7. Access at `username.github.io/affiliate-store-builder-website`

**Custom Domain**:
1. Add CNAME file with domain name
2. Configure DNS at domain registrar
3. Point to `username.github.io`

### Option 4: AWS S3 + CloudFront

**Pros**: Scalable, pay-per-use, excellent performance

**Steps**:

1. Create S3 bucket
2. Enable static website hosting
3. Upload all files
4. Create CloudFront distribution
5. Point to S3 bucket
6. Add custom domain via Route 53

### Option 5: Docker + Cloud Run / Heroku

**Pros**: Full control, scalable, supports custom code

**Docker Setup**:

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY . .
EXPOSE 8000
CMD ["python3", "-m", "http.server", "8000"]
```

**Deploy to Google Cloud Run**:

```bash
# Build image
docker build -t affiliatebuilder .

# Tag image
docker tag affiliatebuilder gcr.io/PROJECT_ID/affiliatebuilder

# Push to registry
docker push gcr.io/PROJECT_ID/affiliatebuilder

# Deploy to Cloud Run
gcloud run deploy affiliatebuilder \
  --image gcr.io/PROJECT_ID/affiliatebuilder \
  --platform managed \
  --region us-central1
```

## DNS Configuration

### For Custom Domain

1. **Register Domain**
   - GoDaddy, Namecheap, Google Domains, etc.
   - Cost: $10-15/year

2. **Point DNS Records**
   - Type: A or CNAME
   - Value: Hosting provider's address
   - TTL: 3600 (default)

3. **SSL Certificate**
   - Most providers include free SSL
   - Auto-renewal typically enabled
   - Verify HTTPS works

### Example DNS Setup (Netlify)

```
Type: CNAME
Name: www
Value: affiliatebuilder.netlify.app
TTL: 3600

Type: A
Name: @
Value: 75.2.60.5
TTL: 3600
```

## SSL/HTTPS Setup

**Automatic (Recommended)**:
- Most hosting providers include free SSL
- Automatically renewed
- No additional configuration needed

**Manual Setup**:
1. Use Let's Encrypt (free)
2. Generate certificate
3. Upload to hosting provider
4. Configure renewal

## Performance Optimization

### Before Deployment

1. **Minify CSS**
   ```bash
   # Using cssnano or similar
   cssnano input.css -o output.css
   ```

2. **Optimize Images**
   - Use WebP format where possible
   - Compress PNG/JPG files
   - Use appropriate dimensions

3. **Enable Compression**
   - Gzip compression
   - Brotli compression (if supported)

4. **Set Cache Headers**
   ```
   Cache-Control: max-age=31536000 (for static assets)
   Cache-Control: max-age=3600 (for HTML)
   ```

### CDN Configuration

Use CDN for faster global delivery:

- **Cloudflare**: Free tier available
- **AWS CloudFront**: Pay-per-use
- **Bunny CDN**: Affordable, fast

## Monitoring & Analytics

### Google Analytics

Add to `<head>` section of all pages:

```html
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

### Uptime Monitoring

Services:
- **UptimeRobot**: Free tier, monitors every 5 minutes
- **Pingdom**: Comprehensive monitoring
- **StatusPage.io**: Public status page

### Error Tracking

- **Sentry**: Error tracking and alerting
- **Rollbar**: Real-time error monitoring
- **LogRocket**: Session replay and analytics

## Security Checklist

- [ ] Enable HTTPS/SSL
- [ ] Set security headers
- [ ] Enable CORS if needed
- [ ] Validate all input (if forms added)
- [ ] Sanitize output
- [ ] Regular security audits
- [ ] Keep dependencies updated
- [ ] Monitor for vulnerabilities

### Security Headers

Add to hosting provider configuration:

```
Strict-Transport-Security: max-age=31536000
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
```

## Backup & Recovery

### Regular Backups

1. **Version Control**: Keep code in Git
2. **Database Backups**: If using backend
3. **File Backups**: Regular snapshots
4. **Disaster Recovery Plan**: Document procedures

### Recovery Procedures

1. **Website Down**: Rollback to last known good version
2. **Data Loss**: Restore from backup
3. **Security Breach**: Investigate, patch, redeploy

## Continuous Deployment

### GitHub Actions Example

```yaml
name: Deploy to Netlify

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Netlify
        uses: netlify/actions/cli@master
        with:
          args: deploy --prod
        env:
          NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
          NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
```

## Cost Comparison

| Provider | Tier | Cost | SSL | CDN | Custom Domain |
|----------|------|------|-----|-----|----------------|
| Netlify | Free | $0 | ✅ | ✅ | ✅ |
| Vercel | Free | $0 | ✅ | ✅ | ✅ |
| GitHub Pages | Free | $0 | ✅ | ✅ | ✅ |
| AWS S3 | Pay-per-use | ~$1/month | ✅ | ✅ | ✅ |
| Heroku | Free | $0 | ✅ | ❌ | ✅ |

## Recommended Setup

**For Maximum Simplicity**:
- **Hosting**: Netlify (free tier)
- **Domain**: Namecheap ($8.88/year)
- **Analytics**: Google Analytics (free)
- **Monitoring**: UptimeRobot (free tier)
- **Total Cost**: ~$10/year

**For Maximum Performance**:
- **Hosting**: Vercel (free tier)
- **CDN**: Cloudflare (free tier)
- **Domain**: Google Domains ($12/year)
- **Analytics**: Vercel Analytics (included)
- **Monitoring**: Pingdom ($10/month)
- **Total Cost**: ~$130/year

## Post-Deployment Checklist

- [ ] Verify all pages load correctly
- [ ] Test all links work
- [ ] Check mobile responsiveness
- [ ] Verify HTTPS/SSL working
- [ ] Test analytics tracking
- [ ] Set up monitoring
- [ ] Configure backups
- [ ] Document deployment process
- [ ] Train team on updates
- [ ] Monitor performance metrics

## Troubleshooting

### Site Not Loading

1. Check DNS propagation: `nslookup yourdomain.com`
2. Verify hosting provider status
3. Check browser cache: Hard refresh (Ctrl+Shift+R)
4. Review hosting provider logs

### Slow Performance

1. Enable CDN
2. Minify CSS/JavaScript
3. Optimize images
4. Enable gzip compression
5. Check hosting provider resources

### SSL Certificate Issues

1. Verify certificate is valid
2. Check certificate expiration
3. Force HTTPS redirect
4. Clear browser cache
5. Contact hosting provider support

## Support

For deployment issues:

1. Check hosting provider documentation
2. Review error logs
3. Contact hosting provider support
4. Post on relevant community forums

## Next Steps

After deployment:

1. **Monitor Performance**: Track metrics daily
2. **Gather Feedback**: Collect user feedback
3. **Iterate**: Make improvements based on feedback
4. **Scale**: Plan for growth and scaling
5. **Maintain**: Keep content and dependencies updated

---

**Deployment Date**: [Add date]
**Deployed To**: [Add hosting provider]
**Domain**: [Add domain]
**Status**: [Add status]
