import { useMemo } from "react";
import { useLocation } from "react-router-dom";

import { flatNavigationItems } from "../app/navigation";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";

const PlaceholderPage = () => {
  const location = useLocation();
  const item = useMemo(
    () => flatNavigationItems.find((navigationItem) => navigationItem.path === location.pathname),
    [location.pathname]
  );
  const title = item ? `${item.label} - ${item.phase}` : "Module - Phase 2";

  return (
    <div>
      <PageHeader
        title={title}
        description="This route is intentionally reserved for a future module. Phase 1 focuses on the Executive Command Center foundation."
      />
      <div className="px-5 py-6 lg:px-8">
        <EmptyState
          title={`${item?.label ?? "Module"} workspace is planned`}
          description="Navigation is live so the operating system has a stable shape, while detailed module workflows remain deferred."
        />
      </div>
    </div>
  );
};

export default PlaceholderPage;
