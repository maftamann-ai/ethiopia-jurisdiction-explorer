import type {
  ApiResponse,
  BreadcrumbData,
  DropdownData,
  ExploreTreeData,
} from '@/types/jurisdiction'

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'https://api.onestop.et/api/v1'

class JurisdictionApiError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'JurisdictionApiError'
  }
}

async function request<T>(endpoint: string): Promise<T> {
  const url = `${BASE_URL}${endpoint}`
  // #region agent log
  fetch('http://127.0.0.1:7492/ingest/8ce4e390-c808-4258-ae23-6c56b04a0d5b',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'9e899c'},body:JSON.stringify({sessionId:'9e899c',location:'jurisdictionApi.ts:request:start',message:'API request starting',data:{baseUrl:BASE_URL,endpoint,url},timestamp:Date.now(),hypothesisId:'B,C'})}).catch(()=>{});
  // #endregion
  try {
    const response = await fetch(url)

    // #region agent log
    fetch('http://127.0.0.1:7492/ingest/8ce4e390-c808-4258-ae23-6c56b04a0d5b',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'9e899c'},body:JSON.stringify({sessionId:'9e899c',location:'jurisdictionApi.ts:request:response',message:'API response received',data:{url,ok:response.ok,status:response.status},timestamp:Date.now(),hypothesisId:'B,D'})}).catch(()=>{});
    // #endregion

    if (!response.ok) {
      throw new JurisdictionApiError(
        `Request failed with status ${response.status}`,
      )
    }

    const json = (await response.json()) as ApiResponse<T>

    // #region agent log
    fetch('http://127.0.0.1:7492/ingest/8ce4e390-c808-4258-ae23-6c56b04a0d5b',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'9e899c'},body:JSON.stringify({sessionId:'9e899c',location:'jurisdictionApi.ts:request:json',message:'API JSON parsed',data:{url,success:json.success,hasData:!!json.data,message:json.message},timestamp:Date.now(),hypothesisId:'D'})}).catch(()=>{});
    // #endregion

    if (!json.success || !json.data) {
      throw new JurisdictionApiError(
        json.message ?? 'Unexpected response from jurisdiction API',
      )
    }

    return json.data
  } catch (error) {
    // #region agent log
    fetch('http://127.0.0.1:7492/ingest/8ce4e390-c808-4258-ae23-6c56b04a0d5b',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'9e899c'},body:JSON.stringify({sessionId:'9e899c',location:'jurisdictionApi.ts:request:error',message:'API request failed',data:{url,errorName:error instanceof Error?error.name:'unknown',errorMessage:error instanceof Error?error.message:String(error)},timestamp:Date.now(),hypothesisId:'B,D,E'})}).catch(()=>{});
    // #endregion
    if (error instanceof JurisdictionApiError) {
      throw error
    }

    throw new JurisdictionApiError(
      'Unable to reach the jurisdiction API. Check your connection and try again.',
    )
  }
}

export async function fetchDropdownChildren(
  parentId?: string,
): Promise<DropdownData> {
  const query = parentId ? `?parent_id=${encodeURIComponent(parentId)}` : ''
  return request<DropdownData>(`/lookups/jurisdictions/dropdown${query}`)
}

export async function fetchJurisdictionTree(): Promise<ExploreTreeData> {
  return request<ExploreTreeData>(
    '/lookups/jurisdictions/explore?country_code=ET',
  )
}

export async function fetchBreadcrumb(
  jurisdictionId: string,
): Promise<BreadcrumbData> {
  return request<BreadcrumbData>(
    `/lookups/jurisdictions/explore?jurisdiction_id=${encodeURIComponent(jurisdictionId)}`,
  )
}

export async function searchJurisdictions(
  query: string,
): Promise<ExploreTreeData> {
  return request<ExploreTreeData>(
    `/lookups/jurisdictions/explore?search=${encodeURIComponent(query)}&country_code=ET`,
  )
}
