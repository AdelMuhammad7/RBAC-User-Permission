import { SiGnuprivacyguard } from "react-icons/si";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { useEffect } from "react";
import { deleteRole, getAllRoles } from "@/slices/rolesSlice";
import CreateNewRole from "./CreateNewRole";
import { Edit } from "lucide-react";
import DeleteComponent from "@/utils/DeleteComponent";

function Role() {
  const dispatch = useAppDispatch();
  const { roles } = useAppSelector((state) => state.role);

  useEffect(() => {
    dispatch(getAllRoles());
  }, [dispatch]);

  return (
    <div>
      <div className="p-5 rounded-xl bg-accent">
        <div className="flex items-center gap-4 text-[30px]">
          <SiGnuprivacyguard className="text-blue-600" />
          <p>Administrator</p>
        </div>

        <p className="text-[20px]">
          Full access to system management. Can configure global settings,
          manage all users and roles, and bypass standard permission checks.
        </p>
      </div>

      <div className="p-5 flex justify-between items-center">
        <p className="text-[18px]">Roles</p>

        <CreateNewRole />
      </div>

      <div>
        <Table>
          <TableCaption>A list of Roles</TableCaption>
          <TableHeader>
            <TableRow className="bg-accent">
              <TableHead className="text-center">id</TableHead>
              <TableHead className="text-center">name</TableHead>
              <TableHead className="text-center">is Protected</TableHead>
              <TableHead className="text-center">created at</TableHead>
              <TableHead className="text-center">settings</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {roles?.length > 0 ? (
              roles.map((el, index) => (
                <TableRow key={index} className="bg-secondary">
                  <TableCell className="text-center"> {index + 1} </TableCell>
                  <TableCell className="text-center"> {el.name} </TableCell>
                  <TableCell className={`text-center `}>
                    {" "}
                    <span
                      className={`p-1 rounded-2xl ${
                        el.isProtected ? "text-green-500" : "text-red-500"
                      }`}>
                      {el.isProtected == true ? "yes" : "no"}{" "}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    {" "}
                    {new Date(el.createdAt).toLocaleDateString("en-GB")}{" "}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex justify-center itme-center gap-5">
                      {el.isProtected == true ? (
                        ""
                      ) : (
                        <div>
                          <Edit />
                        </div>
                      )}
                      {el.isProtected == true ? (
                        ""
                      ) : (
                        <DeleteComponent
                          title="Delete Role"
                          itemName={el.name}
                          successMessage={`${el.name} role deleted successfully`}
                          errorMessage="Failed to delete role"
                          onDelete={async () => {
                            await dispatch(deleteRole(el.id)).unwrap();
                            await dispatch(getAllRoles()).unwrap();
                          }}
                        />
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow className="bg-secondary">
                <TableCell colSpan={4}>no data</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export default Role;
