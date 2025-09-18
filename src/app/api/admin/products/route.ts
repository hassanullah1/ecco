// app/api/products/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../../generated/prisma';

const prisma = new PrismaClient();


// export async function GET() {
//   try {
//     const products = await prisma.products.findMany({
//       include: {
//         categories: {
//           select: {
//             name: true
//           }
//         },
//         product_images: {
//           select: {
//             image_url: true,
//             is_main: true
//           }
//         }
//       },
//       orderBy: {
//         created_at: 'desc'
//       }
//     });

//     return NextResponse.json(products);
//   } catch (error) {
//     console.error('Error fetching products:', error);
//     return NextResponse.json(
//       { error: 'Internal server error' }, 
//       { status: 500 }
//     );
//   }
// }

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Pagination parameters
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;
    
    // Filter parameters
    const searchTerm = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const status = searchParams.get('status') || '';
    
    // Sort parameters
    const sortBy = searchParams.get('sortBy') || 'created_at';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    
    // Build where clause for filtering
    const where: any = {};
    
    if (searchTerm) {
      where.OR = [
        { name: { contains: searchTerm, mode: 'insensitive' } },
        { sku: { contains: searchTerm, mode: 'insensitive' } },
        { description: { contains: searchTerm, mode: 'insensitive' } }
      ];
    }
    
    if (category && category !== 'all') {
      where.categories = {
        name: category
      };
    }
    
    if (status && status !== 'all') {
      if (status === 'inStock') {
        where.stock_quantity = { gt: 0 };
      } else if (status === 'outOfStock') {
        where.stock_quantity = 0;
      }
    }
    
    // Build orderBy clause for sorting
    let orderBy: any = {};
    
    switch (sortBy) {
      case 'name':
        orderBy = { name: sortOrder };
        break;
      case 'category':
        orderBy = { categories: { name: sortOrder } };
        break;
      case 'price':
        orderBy = { price: sortOrder };
        break;
      case 'stock':
        orderBy = { stock_quantity: sortOrder };
        break;
      case 'status':
        orderBy = { stock_quantity: sortOrder };
        break;
      default:
        orderBy = { created_at: 'desc' };
    }
    
    // Get products with pagination, filtering, and sorting
    const [products, total] = await Promise.all([
      prisma.products.findMany({
        skip,
        take: limit,
        where,
        orderBy,
        include: {
          categories: {
            select: {
              name: true
            }
          },
          product_images: {
            select: {
              image_url: true,
              is_main: true
            }
          }
        }
      }),
      prisma.products.count({ where })
    ]);
    
    return NextResponse.json({
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const productData = await request.json();

    // Create the product
    const product = await prisma.products.create({
      data: {
        name: productData.name,
        description: productData.description,
        price: productData.price,
        stock_quantity: productData.stock_quantity,
        category_id: productData.category_id,
        sku: productData.sku,
        weight: productData.weight,
        height: productData.height,
        width: productData.width,
        length: productData.length,
        is_active: productData.is_active,
      },
    });

    // Create product images if they exist
    if (productData.images && productData.images.length > 0) {
      for (const image of productData.images) {
        await prisma.product_images.create({
          data: {
            product_id: product.product_id,
            image_url: image.url,
            alt_text: image.alt_text || `Image of ${productData.name}`,
            is_main: image.is_primary || false,
          },
        });
      }
    }

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    );
  }
}