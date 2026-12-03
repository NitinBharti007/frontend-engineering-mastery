/** Stable deep links to the original published experiments, independent of MDX heading text. */
type EngineeringLab = readonly [anchor: string, label: string, component: string];

export const engineeringLabs: Readonly<Record<string, readonly EngineeringLab[]>> = {
  "01.01": [
    ["lab-packet-journey", "Packet journey", "PacketJourneyLab"],
    ["lab-request-journey", "Request journey", "RequestJourney"],
  ],
  "01.02": [
    ["lab-url-explorer", "URL explorer", "UrlExplorer"],
    ["lab-dns-resolution", "DNS resolution", "DnsResolutionLab"],
  ],
  "01.03": [
    ["lab-http-exchange", "HTTP exchange", "HttpExchangeLab"],
    ["lab-tcp-handshake", "TCP handshake", "TcpHandshakeLab"],
    ["lab-tls-handshake", "TLS handshake", "TlsHandshakeLab"],
    ["lab-http-versions", "HTTP version comparison", "HttpVersionLab"],
  ],
  "19.01": [
    ["lab-requirements-story", "Requirements story", "RequirementsStory"],
    ["lab-architecture-map", "Architecture map", "ArchitectureMap"],
    ["lab-search-request-flow", "Search request flow", "SystemDesignFlowLab"],
    ["lab-search-interface-states", "Search interface states", "SearchStateLab"],
    ["lab-catalog-strategy", "Catalog strategy", "CatalogStrategyLab"],
  ],
  "19.02": [
    ["lab-capacity-estimation", "Capacity estimation", "CapacityEstimateLab"],
    ["lab-latency-percentiles", "Latency percentiles", "LatencyPercentileLab"],
  ],
  "19.03": [
    ["lab-architecture-impact", "Architecture impact", "ArchitectureImpactLab"],
    ["lab-boundary-workshop", "Boundary workshop", "BoundaryWorkshop"],
    ["lab-provider-switching", "Provider switching", "ProviderSwitchLab"],
    ["lab-solid-workshop", "SOLID workshop", "SolidWorkshop"],
  ],
  "19.04": [
    ["lab-cart-ownership", "Cart ownership", "CartOwnershipLab"],
    ["lab-state-ownership", "State ownership", "StateHomeLab"],
    ["lab-checkout-machine", "Checkout state machine", "CheckoutMachineLab"],
  ],
  "19.05": [
    ["lab-data-normalization", "Data normalization", "NormalizationLab"],
    ["lab-contract-validation", "Contract validation", "ContractValidationLab"],
  ],
  "19.06": [
    ["lab-api-request-exchange", "API request exchange", "ApiExchangeLab"],
    ["lab-taskspace-api-workshop", "TaskSpace API workshop", "ApiWorkspaceLab"],
    ["lab-api-contract-validation", "API contract validation", "ApiContractLab"],
    ["lab-payload-comparison", "Payload comparison", "ApiPayloadLab"],
    ["lab-integration-architecture", "Integration architecture", "ApiIntegrationLab"],
  ],
  "19.07": [
    ["lab-request-scheduling", "Request scheduling", "RequestScheduleLab"],
    ["lab-search-race", "Search race", "SearchRaceLab"],
    ["lab-input-rate", "Input rate", "InputRateLab"],
    ["lab-retry-policy", "Retry policy", "RetryPolicyLab"],
    ["lab-taskspace-recovery", "TaskSpace recovery", "PartialBoardLab"],
  ],
  "19.08": [
    ["lab-http-cache", "HTTP cache", "HttpCacheLab"],
    ["lab-cache-key", "Cache key isolation", "CacheKeyLab"],
    ["lab-stale-refresh", "Stale refresh", "StaleRefreshLab"],
    ["lab-cache-invalidation", "TaskSpace invalidation", "CacheInvalidationLab"],
    ["lab-cache-eviction", "Cache eviction", "CacheEvictionLab"],
  ],
  "19.09": [
    ["lab-mutation-feedback", "Mutation feedback", "MutationFeedbackLab"],
    ["lab-concurrent-rollback", "Concurrent rollback", "RollbackMutationLab"],
    ["lab-acknowledgement-order", "Acknowledgement order", "AcknowledgementOrderLab"],
    ["lab-temporary-task", "Temporary task", "TemporaryTaskLab"],
    ["lab-idempotent-submission", "Duplicate submission", "IdempotencyLab"],
    ["lab-mutation-conflict", "Version conflict", "ConflictResolutionLab"],
    ["lab-read-your-writes", "Read-your-writes", "ReadYourWritesLab"],
  ],
  "19.10": [
    ["lab-rendering-strategy", "Rendering strategies", "RenderingStrategyLab"],
    ["lab-static-regeneration", "Static regeneration", "RegenerationLab"],
    ["lab-hydration", "Hydration", "HydrationLab"],
    ["lab-component-boundaries", "Component boundaries", "ComponentBoundaryLab"],
    ["lab-streaming-dashboard", "Streaming dashboard", "StreamingDashboardLab"],
    ["lab-navigation-history", "Navigation history", "NavigationHistoryLab"],
    ["lab-route-loading", "Route loading", "RouteLoadingLab"],
  ],
  "19.11": [
    ["lab-browser-pipeline", "Browser pipeline", "BrowserPipelineLab"],
    ["lab-rendering-change", "Rendering changes", "RenderingChangeLab"],
    ["lab-layout-read-write", "Layout reads and writes", "LayoutReadWriteLab"],
    ["lab-main-thread", "Main thread", "MainThreadLab"],
    ["lab-memory-lifecycle", "Memory lifecycle", "MemoryLifecycleLab"],
    ["lab-web-vitals", "Web Vitals", "WebVitalsLab"],
    ["lab-performance-budget", "Performance budgets", "PerformanceBudgetLab"],
  ],
  "19.12": [
    ["lab-edge-delivery", "Edge delivery", "EdgeDeliveryLab"],
    ["lab-transport-delivery", "HTTP transport", "TransportDeliveryLab"],
    ["lab-compression-delivery", "Compression", "CompressionDeliveryLab"],
    ["lab-bundle-graph", "Bundle graph", "BundleGraphLab"],
    ["lab-resource-priority", "Resource priority", "ResourcePriorityLab"],
    ["lab-media-delivery", "Images and fonts", "MediaDeliveryLab"],
    ["lab-asset-release", "Asset releases", "AssetReleaseLab"],
    ["lab-delivery-scale", "Delivery scale", "DeliveryScaleLab"],
  ],
};
