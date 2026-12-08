import { getAllServiceGroups } from "@/api-services/service-group/getAllServiceGroups";
import ServiceGroupTable from "./serviceGroupTable";

export default async function ServiceGroup() {
  const { data: serviceGroups } = await getAllServiceGroups(
    "sort=status -createdAt&fields=name type status",
  );
  return (
    <div className="card pb-4">
      <ServiceGroupTable serviceGroups={serviceGroups} />
    </div>
  );
}
