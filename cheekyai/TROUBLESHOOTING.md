# 🔧 Troubleshooting Guide

## "Failed to get response from AI" Error

If you're seeing this error, follow these steps to diagnose and fix it:

---

## 🔍 Step 1: Test Your API Key

I created a test endpoint for you. Open this URL in your browser:

```
http://localhost:3000/api/test-key
```

**What you should see:**

### ✅ Good Response:
```json
{
  "success": true,
  "configured": true,
  "provider": "OpenAI",
  "prefix": "sk-proj...",
  "length": 56,
  "isValidFormat": true,
  "message": "API key is configured"
}
```

### ❌ Problem - No Key:
```json
{
  "success": false,
  "configured": false,
  "message": "No API key found. Please configure your key at /api-setup"
}
```
**Fix:** Go to `/api-setup` and enter your key

### ⚠️ Problem - Invalid Format:
```json
{
  "success": true,
  "isValidFormat": false,
  "warning": "Key format looks unusual..."
}
```
**Fix:** Double-check you copied the entire key correctly

---

## 🔍 Step 2: Check Browser Console

1. Open browser DevTools (F12 or Right-click → Inspect)
2. Go to **Console** tab
3. Send a message in the chat
4. Look for error messages

### Common Errors:

#### **"Invalid API key"** (401 Error)
```
AI API Error Response: { status: 401, ... }
```
**Problem:** Your API key is wrong or expired

**Fix:**
- Get a new key from your provider
- Make sure you copied it completely
- Check for extra spaces

#### **"Rate limit exceeded"** (429 Error)
```
AI API Error Response: { status: 429, ... }
```
**Problem:** You've hit rate limits or ran out of credits

**Fix:**
- Wait a few minutes and try again
- Check your API account balance
- Upgrade your plan if needed

#### **"Model not found"** (404 Error)
```
AI API Error Response: { status: 404, ... }
```
**Problem:** The model specified doesn't exist or you don't have access

**Fix:** Edit `app/api/ai-chat/route.ts` and change the model

---

## 🔍 Step 3: Check Your API Provider

### **OpenAI** (https://platform.openai.com/)
1. Go to https://platform.openai.com/api-keys
2. Verify your key exists
3. Check **Usage** tab for remaining credits
4. Make sure you have billing set up

**Common Issues:**
- Free trial expired (need to add payment method)
- No credits remaining
- Key was deleted or regenerated

### **Anthropic Claude** (https://console.anthropic.com/)
1. Go to https://console.anthropic.com/
2. Check API Keys section
3. Verify you have credits

**Common Issues:**
- Need to request API access
- Different endpoint URL needed

### **Google Gemini** (https://makersuite.google.com/)
1. Go to https://makersuite.google.com/app/apikey
2. Verify your key
3. Check quota limits

**Common Issues:**
- Different API endpoint required
- Need to modify the API call format

---

## 🔍 Step 4: Check the Server Logs

In your terminal where `npm run dev` is running, look for error messages:

### Look for:
```
AI API Error Response: { status: ..., statusText: ..., errorData: ... }
```

or

```
Error calling AI API: ...
```

**The logs will tell you exactly what went wrong!**

---

## 🛠️ Quick Fixes

### Fix 1: Update to a Different Model
If you're using OpenAI, try changing the model.

Edit: `app/api/ai-chat/route.ts`

Find this line (around line 115):
```typescript
model: 'gpt-3.5-turbo', // or 'gpt-4', etc.
```

Try these alternatives:
- `gpt-3.5-turbo` (cheapest, fastest)
- `gpt-4` (more expensive, smarter)
- `gpt-4-turbo-preview` (latest)

### Fix 2: Verify API Endpoint
For OpenAI, the endpoint should be:
```
https://api.openai.com/v1/chat/completions
```

For Claude (Anthropic), you'll need:
```typescript
// In app/api/ai-chat/route.ts, change the fetch URL:
const aiResponse = await fetch('https://api.anthropic.com/v1/messages', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-api-key': apiKey,
    'anthropic-version': '2023-06-01'
  },
  body: JSON.stringify({
    model: 'claude-3-sonnet-20240229',
    max_tokens: 1024,
    messages: messages.slice(1) // Remove system message for Claude
  }),
});
```

### Fix 3: Test with curl
Test your API key directly:

**OpenAI:**
```bash
curl https://api.openai.com/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY_HERE" \
  -d '{
    "model": "gpt-3.5-turbo",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'
```

If this works, your key is valid!

---

## 🔍 Step 5: Check Network Issues

### Browser Network Tab:
1. Open DevTools (F12)
2. Go to **Network** tab
3. Send a chat message
4. Look for the `/api/ai-chat` request
5. Click on it and check:
   - **Status**: Should be 200
   - **Response**: Check error message
   - **Headers**: Verify request format

---

## 📋 Common Error Messages & Solutions

| Error Message | Cause | Solution |
|--------------|-------|----------|
| "Invalid API key" | Wrong key | Re-enter key at `/api-setup` |
| "Rate limit exceeded" | Too many requests | Wait or upgrade plan |
| "Insufficient credits" | No money/credits | Add payment method |
| "Model not found" | Wrong model name | Change model in code |
| "Failed to connect" | Network issue | Check internet connection |
| "CORS error" | Browser blocking | This shouldn't happen (server-side) |

---

## 🎯 Debugging Checklist

Use this checklist to troubleshoot:

- [ ] Visit `/api/test-key` - Does it show configured: true?
- [ ] Is your API key valid and copied correctly?
- [ ] Do you have credits/billing set up with your provider?
- [ ] Check browser console for specific error codes
- [ ] Check server terminal for detailed error logs
- [ ] Test API key with curl command
- [ ] Verify you're using the correct model name
- [ ] Check provider's status page for outages

---

## 🆘 Still Not Working?

If you've tried everything:

1. **Copy the error from browser console**
2. **Copy the error from server terminal**
3. **Check which provider you're using** (OpenAI/Claude/Gemini)
4. **Verify your key format:**
   - OpenAI: `sk-proj-...` (newer) or `sk-...` (older)
   - Claude: `sk-ant-...`
   - Gemini: `AIza...`

### Most Common Issue: ⚠️
**Your API key is valid BUT you need to add a payment method!**

Even with free credits, many providers require a credit card on file.

---

## 💡 Tips

- **OpenAI**: Free trial gives $5 credit that expires after 3 months
- **Claude**: Need to request API access
- **Gemini**: Has free tier but different API format
- **Always check**: Provider's dashboard for usage/limits

---

## 🎉 Success Indicators

You know it's working when:
- ✅ `/api/test-key` shows `configured: true`
- ✅ Browser console shows no errors
- ✅ Cheeky responds with actual content (not error message)
- ✅ Responses are unique (not random from array)
- ✅ Responses use formatting (*bold*, _italic_)

---

**Need more help? Check the error messages and follow the steps above!** 🔍

