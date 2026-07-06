# Netlify Deployment Guide

Complete step-by-step guide to deploy the Affiliate Store Builder website to Netlify with a custom domain.

## Prerequisites

- Netlify account (free at [netlify.com](https://netlify.com))
- GitHub account (optional but recommended)
- Custom domain (optional, Netlify provides free subdomain)

## Option 1: Deploy via GitHub (Recommended)

### Step 1: Initialize Git Repository

```bash
cd /home/ubuntu/affiliate-store-builder-website
git init
git add .
git commit -m "Initial commit: Affiliate Store Builder website"
```

### Step 2: Create GitHub Repository

1. Go to [github.com/new](https://github.com/new)
2. Create repository named `affiliate-store-builder-website`
3. Do NOT initialize with README (we already have one)
4. Click "Create repository"

### Step 3: Push to GitHub

```bash
git remote add origin https://github.com/YOUR_USERNAME/affiliate-store-builder-website.git
git branch -M main
git push -u origin main
```

### Step 4: Connect to Netlify

1. Go to [app.netlify.com](https://app.netlify.com)
2. Click "New site from Git"
3. Choose GitHub
4. Authorize Netlify to access your GitHub account
5. Select `affiliate-store-builder-website` repository
6. Click "Deploy site"

**Netlify will automatically:**
- Detect it's a static site
- Deploy all files
- Provide a free subdomain (e.g., `affiliatebuilder.netlify.app`)
- Enable SSL/HTTPS automatically
- Set up continuous deployment

### Step 5: Configure Custom Domain (Optional)

1. Go to Site Settings → Domain Management
2. Click "Add custom domain"
3. Enter your domain (e.g., `affiliatebuilder.com`)
4. Follow DNS configuration instructions
5. Netlify will automatically provision SSL certificate

## Option 2: Deploy via Drag & Drop

### Step 1: Prepare Files

```bash
cd /home/ubuntu/affiliate-store-builder-website
# Ensure all files are ready
ls -la
```

### Step 2: Drag & Drop to Netlify

1. Go to [app.netlify.com](https://app.netlify.com)
2. Click "Deploy manually"
3. Drag the entire `affiliate-store-builder-website` folder onto the Netlify window
4. Wait for deployment to complete

**Result:**
- Automatic subdomain assigned
- SSL certificate enabled
- Site live in seconds

## Option 3: Deploy via Netlify CLI

### Step 1: Install Netlify CLI

```bash
npm install -g netlify-cli
# or
yarn global add netlify-cli
```

### Step 2: Authenticate

```bash
netlify login
```

This opens browser to authenticate with Netlify.

### Step 3: Deploy

```bash
cd /home/ubuntu/affiliate-store-builder-website
netlify deploy --prod
```

**Options:**
- `--prod` - Deploy to production (live site)
- `--alias preview` - Deploy to preview URL for testing

### Step 4: Configure Site

```bash
netlify open
```

This opens your Netlify dashboard to configure settings.

## DNS Configuration for Custom Domain

### If Using Netlify DNS (Recommended)

1. Register domain at any registrar
2. In Netlify Site Settings → Domain Management
3. Click "Change nameservers"
4. Follow instructions to point domain to Netlify nameservers
5. Wait 24-48 hours for DNS propagation
6. Netlify automatically provisions SSL certificate

### If Using External DNS

1. In Netlify Site Settings → Domain Management
2. Add custom domain
3. Note the DNS records provided
4. Go to your domain registrar
5. Add DNS records:
   - **Type**: A
   - **Name**: @ (or leave blank)
   - **Value**: `75.2.60.5` (Netlify's IP)
   - **TTL**: 3600

6. For www subdomain:
   - **Type**: CNAME
   - **Name**: www
   - **Value**: `affiliatebuilder.netlify.app`
   - **TTL**: 3600

7. Wait for DNS propagation (usually 24 hours)

## Netlify Configuration

The project includes `netlify.toml` with:

- ✅ Static site build configuration
- ✅ Security headers (XSS protection, CORS)
- ✅ Cache headers for performance
- ✅ HTTP to HTTPS redirect
- ✅ SPA routing support

No additional configuration needed!

## Continuous Deployment

After connecting GitHub:

1. **Make changes** to files locally
2. **Commit and push** to GitHub
   ```bash
   git add .
   git commit -m "Update content"
   git push origin main
   ```
3. **Netlify automatically:**
   - Detects changes
   - Rebuilds site
   - Deploys new version
   - Keeps previous versions for rollback

## Monitoring & Analytics

### Netlify Analytics

1. Go to Site Settings → Analytics
2. Enable Netlify Analytics (paid feature)
3. View real-time traffic and performance

### Google Analytics

Add to all HTML files in `<head>`:

```html
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

## Performance Optimization

Netlify automatically provides:

- ✅ Global CDN (content delivery network)
- ✅ Automatic image optimization
- ✅ Gzip compression
- ✅ HTTP/2 support
- ✅ Edge caching

### Check Performance

1. Go to Site Settings → Analytics
2. View performance metrics
3. Monitor Core Web Vitals

## Security

Netlify automatically provides:

- ✅ SSL/HTTPS (free)
- ✅ DDoS protection
- ✅ Automatic certificate renewal
- ✅ Security headers (configured in netlify.toml)

### Additional Security

1. Enable two-factor authentication on Netlify account
2. Review Site Settings → Access Control
3. Set up branch protection on GitHub
4. Review deployment logs regularly

## Troubleshooting

### Site Not Deploying

1. Check Netlify deploy logs
2. Verify `netlify.toml` syntax
3. Ensure all files are committed to Git
4. Check GitHub connection status

### DNS Not Resolving

1. Verify DNS records are correct
2. Wait 24-48 hours for propagation
3. Use `nslookup` to check:
   ```bash
   nslookup affiliatebuilder.com
   ```
4. Clear browser DNS cache

### SSL Certificate Not Working

1. Verify domain is properly configured
2. Wait for certificate provisioning (usually automatic)
3. Force HTTPS in Netlify settings
4. Clear browser cache and try again

### Performance Issues

1. Check Netlify Analytics
2. Enable image optimization
3. Minify CSS/JavaScript
4. Review CDN cache settings

## Rollback to Previous Version

If deployment breaks:

1. Go to Netlify Deploys
2. Find previous working deployment
3. Click "Restore"
4. Confirm restoration

## Monitoring Uptime

### UptimeRobot (Free)

1. Go to [uptimerobot.com](https://uptimerobot.com)
2. Create account
3. Add monitor for your domain
4. Set check interval to 5 minutes
5. Get alerts if site goes down

## Cost

- **Netlify Free Tier**: $0/month
  - Unlimited sites
  - Free SSL
  - Global CDN
  - Continuous deployment
  - 100GB bandwidth/month
  - Perfect for this website

- **Custom Domain**: ~$10-15/year
- **Total Annual Cost**: ~$10-15

## Deployment Checklist

- [ ] GitHub repository created and pushed
- [ ] Netlify account created
- [ ] Site connected to GitHub
- [ ] Automatic deployment working
- [ ] Custom domain configured (optional)
- [ ] DNS records pointing correctly
- [ ] SSL certificate provisioned
- [ ] Analytics configured
- [ ] Uptime monitoring set up
- [ ] Performance verified
- [ ] Security headers enabled
- [ ] Cache headers configured

## Next Steps

1. **Monitor**: Check analytics daily for first week
2. **Optimize**: Gather feedback and make improvements
3. **Promote**: Share link on social media and communities
4. **Maintain**: Keep content updated and dependencies current
5. **Scale**: Plan for growth and additional features

## Support

- **Netlify Docs**: [docs.netlify.com](https://docs.netlify.com)
- **Netlify Support**: [support.netlify.com](https://support.netlify.com)
- **Community**: [community.netlify.com](https://community.netlify.com)

---

**Deployment Status**: Ready for Netlify
**Recommended Option**: GitHub + Netlify (Option 1)
**Estimated Time**: 10-15 minutes
**Cost**: Free (with optional custom domain)
