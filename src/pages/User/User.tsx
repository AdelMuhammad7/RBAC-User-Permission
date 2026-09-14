import { Edit, Users } from "lucide-react";
import AddUser from "./AddUser";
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
import { deleteUser, getAllUsers } from "@/slices/userSlice";
import DeleteComponent from "@/utils/DeleteComponent";
import { useNavigate } from "react-router-dom";

function User() {
  const nav = useNavigate();
  const dispatch = useAppDispatch();
  const { users } = useAppSelector((state) => state.user);

  useEffect(() => {
    dispatch(getAllUsers());
  }, [dispatch]);
  return (
    <div>
      <div className="p-5 rounded-xl bg-accent">
        <div className="flex items-center gap-4 text-[30px]">
          <Users className="text-blue-600" />
          <p>Users</p>
        </div>

        <p className="text-[20px]">
          Manage platform access, roles, and user states.
        </p>
      </div>

      <div className="p-5 flex justify-between items-center">
        <p className="text-[18px]">Users</p>

        <AddUser />
      </div>

      <div>
        <Table>
          <TableCaption>A list of Roles</TableCaption>
          <TableHeader>
            <TableRow className="bg-accent">
              <TableHead className="text-center">id</TableHead>
              <TableHead className="text-center">name</TableHead>
              <TableHead className="text-center">email</TableHead>
              <TableHead className="text-center">created at</TableHead>
              <TableHead className="text-center">role</TableHead>
              <TableHead className="text-center">settings</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users?.length > 0 ? (
              users.map((el, index) => (
                <TableRow key={index} className="bg-secondary">
                  <TableCell className="text-center"> {index + 1} </TableCell>
                  <TableCell className="text-center"> {el.username} </TableCell>
                  <TableCell className="text-center"> {el.email} </TableCell>
                  <TableCell className="text-center">
                    {" "}
                    {new Date(el.createdAt).toLocaleDateString("en-GB")}{" "}
                  </TableCell>
                  <TableCell className="text-center">
                    {" "}
                    {el.role.name}{" "}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex justify-center itme-center gap-5">
                      <Edit className="cursor-pointer hover:text-primary duration-300" onClick={() => nav(`${el.id}`)} />

                      <DeleteComponent
                        title="Delete User"
                        itemName={el.username}
                        successMessage={`${el.username} user deleted successfully`}
                        errorMessage="Failed to delete user"
                        onDelete={async () => {
                          await dispatch(deleteUser(el.id)).unwrap();
                          await dispatch(getAllUsers()).unwrap();
                        }}
                      />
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

export default User;
