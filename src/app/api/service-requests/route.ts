import { NextRequest, NextResponse } from 'next/server';
import { getCmsContent, getPublishedServices, saveServiceRequest } from '@/lib/cms';
import { validateServiceRequestInput } from '@/lib/validation';
import { ServiceRequestPayload } from '@/types/cms';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    let body: Partial<ServiceRequestPayload>;
    try {
      body = (await request.json()) as Partial<ServiceRequestPayload>;
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON request payload.' },
        { status: 400 }
      );
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json(
        { error: 'Request payload must be a JSON object.' },
        { status: 400 }
      );
    }

    const [cms, publishedServices] = await Promise.all([
      getCmsContent(),
      getPublishedServices(),
    ]);

    const validServiceSlugs = publishedServices.map((s) => s.slug);
    const { timelines, budgetRanges } = cms.pages.request.formConfig;

    const validation = validateServiceRequestInput(
      body,
      validServiceSlugs,
      timelines,
      budgetRanges
    );

    if (!validation.valid || !validation.sanitized) {
      return NextResponse.json(
        {
          error: 'Please correct the highlighted form fields.',
          fieldErrors: validation.errors,
        },
        { status: 422 }
      );
    }

    const matchedService = publishedServices.find(
      (s) => s.slug === validation.sanitized!.serviceSlug
    );
    if (!matchedService) {
      return NextResponse.json(
        {
          error: 'Selected service is not currently published.',
          fieldErrors: { serviceSlug: 'Select a published service from the catalog.' },
        },
        { status: 422 }
      );
    }

    const saved = await saveServiceRequest(validation.sanitized, matchedService.title);

    return NextResponse.json(
      {
        id: saved.id,
        serviceSlug: saved.serviceSlug,
        serviceTitle: saved.serviceTitle,
        submittedAt: saved.submittedAt,
        status: saved.status,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to store service request:', error);
    return NextResponse.json(
      { error: 'Unable to submit your service request right now. Please try again.' },
      { status: 500 }
    );
  }
}
