import type {
  CEOPriority,
  Client,
  Decision,
  Expense,
  Finding,
  KeyResult,
  Objective,
  Opportunity,
  Product,
  Project,
  RDProgram,
  RevenueRecord,
  Risk,
} from "../../types/business";

export type RepositoryListParams = {
  organizationId: string;
};

export type DateRangeParams = RepositoryListParams & {
  from?: string;
  to?: string;
};

export type RepositoryResult<T> = Promise<T>;

export type ClientRepository = {
  list(params: RepositoryListParams): RepositoryResult<Client[]>;
  getById(organizationId: string, clientId: string): RepositoryResult<Client | null>;
};

export type OpportunityRepository = {
  list(params: RepositoryListParams): RepositoryResult<Opportunity[]>;
  getById(
    organizationId: string,
    opportunityId: string
  ): RepositoryResult<Opportunity | null>;
};

export type ProjectRepository = {
  list(params: RepositoryListParams): RepositoryResult<Project[]>;
  getById(organizationId: string, projectId: string): RepositoryResult<Project | null>;
};

export type FinanceRepository = {
  listRevenue(params: DateRangeParams): RepositoryResult<RevenueRecord[]>;
  listExpenses(params: DateRangeParams): RepositoryResult<Expense[]>;
  getCashBalance(organizationId: string): RepositoryResult<number | null>;
};

export type RDRepository = {
  listPrograms(params: RepositoryListParams): RepositoryResult<RDProgram[]>;
  listFindings(params: RepositoryListParams): RepositoryResult<Finding[]>;
};

export type ProductRepository = {
  list(params: RepositoryListParams): RepositoryResult<Product[]>;
  getById(organizationId: string, productId: string): RepositoryResult<Product | null>;
};

export type StrategyRepository = {
  listObjectives(params: RepositoryListParams): RepositoryResult<Objective[]>;
  listKeyResults(params: RepositoryListParams): RepositoryResult<KeyResult[]>;
  listCEOPriorities(params: RepositoryListParams): RepositoryResult<CEOPriority[]>;
};

export type GovernanceRepository = {
  listRisks(params: RepositoryListParams): RepositoryResult<Risk[]>;
  listDecisions(params: RepositoryListParams): RepositoryResult<Decision[]>;
};

export type NodernoRepositories = {
  clients: ClientRepository;
  opportunities: OpportunityRepository;
  projects: ProjectRepository;
  finance: FinanceRepository;
  rd: RDRepository;
  products: ProductRepository;
  strategy: StrategyRepository;
  governance: GovernanceRepository;
};
