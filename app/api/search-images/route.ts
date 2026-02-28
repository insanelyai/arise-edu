import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { keyword } = await req.json();
    
    if (!keyword) {
      return NextResponse.json({ error: 'Keyword is required' }, { status: 400 });
    }

    console.log(`Searching for image with keyword: ${keyword}`);

    const searchQuery = encodeURIComponent(keyword.trim());
    const url = `https://www.google.com/search?tbm=isch&q=${searchQuery}&safe=active`;
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Referer': 'https://www.google.com/',
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Site': 'same-origin',
        'Cache-Control': 'no-cache',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.status} ${response.statusText}`);
    }

    const html = await response.text();
    let imageUrl = '';

    const patterns = [
      /\["(https:\/\/[^"]+\.(?:jpg|jpeg|png|gif|webp|avif))"/gi,
      /"ou":"(https:\/\/[^"]+\.(?:jpg|jpeg|png|gif|webp|avif))"/gi,
      /"ow":\d+,"oh":\d+,"ou":"(https:\/\/[^"]+)"/gi,
      /\["https:\/\/[^"]+\.(?:jpg|jpeg|png|gif|webp|avif)","[^"]*","[^"]*","([^"]+)"/gi,
    ];

    for (const pattern of patterns) {
      const matches = [...html.matchAll(pattern)];
      if (matches.length > 0) {
        for (let i = 2; i < Math.min(matches.length, 20); i++) {
          const url = matches[i][1] || matches[i][0];
          if (url && url.startsWith('http') && 
              (url.includes('.jpg') || url.includes('.jpeg') || 
               url.includes('.png') || url.includes('.gif') || 
               url.includes('.webp') || url.includes('.avif') ||
               url.includes('googleusercontent.com') || url.includes('gstatic.com'))) {
            imageUrl = url;
            console.log(`Found image URL: ${imageUrl}`);
            break;
          }
        }
        if (imageUrl) break;
      }
    }

    if (!imageUrl) {
      const scriptMatches = html.match(/AF_initDataCallback[\s\S]*?\["https:\/\/[^"]+"/g);
      if (scriptMatches) {
        for (const match of scriptMatches) {
          const urlMatch = match.match(/"https:\/\/[^"]+\.(?:jpg|jpeg|png|gif|webp|avif)"/);
          if (urlMatch) {
            imageUrl = urlMatch[0].replace(/"/g, '');
            console.log(`Found image URL from script: ${imageUrl}`);
            break;
          }
        }
      }
    }

    if (!imageUrl) {
      const base64Matches = html.match(/data:image\/[^;]+;base64,[A-Za-z0-9+/=]+/g);
      if (base64Matches && base64Matches.length > 0) {
        const imgTagMatches = html.match(/<img[^>]+src="(https:\/\/[^"]+)"/gi);
        if (imgTagMatches) {
          for (const match of imgTagMatches) {
            const urlMatch = match.match(/src="(https:\/\/[^"]+)"/);
            if (urlMatch && (urlMatch[1].includes('googleusercontent.com') || 
                urlMatch[1].match(/\.(jpg|jpeg|png|gif|webp|avif)/i))) {
              imageUrl = urlMatch[1];
              console.log(`Found image URL from img tag: ${imageUrl}`);
              break;
            }
          }
        }
      }
    }

    console.log(`Final image URL: ${imageUrl}`);

    if (!imageUrl) {
      return NextResponse.json(
        { error: 'No image found on Google Images' },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      imageUrl,
      alt: keyword
    });
  } catch (error) {
    console.error('Error in image search API:', error);
    return NextResponse.json(
      { 
        error: 'Failed to search for images',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    );
  }
} 