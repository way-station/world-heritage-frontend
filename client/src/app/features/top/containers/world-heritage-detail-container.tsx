import { useEffect, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useWorldHeritageDetail } from "../hooks/use-world-heritage-detail";
import { HeritageDetailLayout } from "../components/heritage-detail/HeritageDetailLayout";
import BreadcrumbContext from "@features/breadcrumbs/BreadCrumbProvider";
import { Spinner } from "@shared/uis/Spinner.tsx";
import { ErrorPanel } from "@shared/uis/ErrorPanel.tsx";
import { useText } from "@shared/locale/ui-text.ts";

export function WorldHeritageDetailContainer() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const text = useText();

  useEffect(() => {
    if (!id) navigate("/heritages", { replace: true });
  }, [id, navigate]);

  const { item, reload, isLoading, isError } = useWorldHeritageDetail(id);
  const breadcrumbCtx = useContext(BreadcrumbContext);
  if (!breadcrumbCtx) throw new Error("BreadcrumbProvider is missing");

  const { setLabel } = breadcrumbCtx;

  useEffect(() => {
    const label = isLoading
      ? text.breadcrumbLoading
      : isError
        ? text.breadcrumbLoadError
        : (item?.title ?? text.breadcrumbDetails);
    setLabel("/heritages/:id", label);
  }, [setLabel, isLoading, isError, item?.title, text]);

  if (isLoading) return <Spinner />;

  if (isError) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <ErrorPanel message={text.siteLoadError} onRetry={reload} />
        <div className="mt-4 text-center">
          <button onClick={() => navigate("/heritages")}>{text.backToWorldHeritages}</button>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div>
        <p>{text.siteNotFound}</p>
        <button onClick={() => navigate("/heritages")}>{text.backToWorldHeritages}</button>
      </div>
    );
  }

  return <HeritageDetailLayout item={item} />;
}
