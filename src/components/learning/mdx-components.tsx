import type { ReactNode } from "react";
import type { MDXComponents } from "mdx/types";
import { KnowledgeCheck, PredictOutput, StepVisualizer } from "./mdx-interactions";
import { CodePlayground } from "./code-playground";
import { CopyablePre } from "./copyable-pre";
import { PracticeChallenge } from "./coding-challenge";
import { YouTubeVideo } from "./youtube-video";
import { CatalogStrategyLab, SystemDesignFlowLab } from "./system-design-labs";
import { CapacityEstimateLab, LatencyPercentileLab } from "./capacity-labs";
import { ArchitectureMap, SearchStateLab } from "./system-design-visuals";
import { RequirementsStory } from "./requirements-story";
import { CartOwnershipLab, CheckoutMachineLab, StateHomeLab } from "./state-labs";
import { NormalizationLab, ContractValidationLab } from "./data-model-labs";
import {
  ApiContractLab,
  ApiExchangeLab,
  ApiIntegrationLab,
  ApiPayloadLab,
  ApiWorkspaceLab,
} from "./api-design-labs";
import {
  ArchitectureImpactLab,
  BoundaryWorkshop,
  ProviderSwitchLab,
  SolidWorkshop,
} from "./architecture-labs";
import { HttpExchangeLab, HttpVersionLab, TcpHandshakeLab, TlsHandshakeLab } from "./http-labs";
import {
  BrowserRequestLab,
  DnsResolutionLab,
  PacketJourneyLab,
  UrlExplorer,
} from "./web-fundamentals-labs";

function Note({ children, title = "Engineering note" }: { children: ReactNode; title?: string }) {
  return (
    <aside className="core-note mdx-note">
      <strong>{title}</strong>
      <div>{children}</div>
    </aside>
  );
}

export const handbookComponents: MDXComponents = {
  Note,
  YouTubeVideo,
  CatalogStrategyLab,
  SystemDesignFlowLab,
  ArchitectureMap,
  SearchStateLab,
  RequirementsStory,
  CartOwnershipLab,
  CheckoutMachineLab,
  StateHomeLab,
  NormalizationLab,
  ContractValidationLab,
  ApiContractLab,
  ApiExchangeLab,
  ApiIntegrationLab,
  ApiPayloadLab,
  ApiWorkspaceLab,
  ArchitectureImpactLab,
  BoundaryWorkshop,
  ProviderSwitchLab,
  SolidWorkshop,
  CapacityEstimateLab,
  LatencyPercentileLab,
  RequestJourney: BrowserRequestLab,
  PacketJourneyLab,
  UrlExplorer,
  DnsResolutionLab,
  HttpExchangeLab,
  TcpHandshakeLab,
  TlsHandshakeLab,
  HttpVersionLab,
  StepVisualizer,
  PredictOutput,
  CodePlayground,
  PracticeChallenge,
  pre: CopyablePre,
  KnowledgeCheck,
  table: ({ children, ...props }) => (
    <div className="mdx-table-scroll" role="region" aria-label="Comparison table" tabIndex={0}>
      <table {...props}>{children}</table>
    </div>
  ),
};
