// app/api/formations/[slug]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getFormationBySlug } from '@/services/supabaseService'; 

// GET handler pour récupérer les données de formation
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    console.log('🚀 ===== DÉBUT API ROUTE =====');
    const { slug } = await params;
    
    console.log('🔍 API route appelée pour:', slug);
    console.log('🌐 URL complète:', request.url);
    console.log('📋 Headers:', Object.fromEntries(request.headers.entries()));
    
    const formationData = await getFormationBySlug(slug);
    
    console.log('📊 Résultat getFormationBySlug:', formationData ? 'SUCCESS' : 'NULL');
    
    if (!formationData) {
      console.log('❌ Formation non trouvée dans API:', slug);
      return NextResponse.json(
        { error: 'Formation not found' },
        { status: 404 }
      );
    }

    console.log('✅ Données de formation trouvées:', slug);
    console.log('📄 Données à envoyer:', JSON.stringify(formationData, null, 2));
    
    const response = NextResponse.json(formationData);
    console.log('🔧 Headers de réponse:', Object.fromEntries(response.headers.entries()));
    console.log('✅ ===== FIN API ROUTE =====');
    
    return response;
    
  } catch (error) {
    console.error('❌ ===== ERREUR API ROUTE =====');
    console.error('Error:', error);
    console.error('Stack:', error instanceof Error ? error.stack : 'No stack');
    console.error('==========================');
    
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}