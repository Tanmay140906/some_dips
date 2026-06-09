export const isAdmin = (user) => user?.role === "admin";
export const isClubMember = (user) => user?.role === "club_member";
export const canManage = (user) => user?.role === "admin" || user?.role === "club_member";
export const isOwner = (user, owner) => user?._id && owner?._id && user._id === owner._id;
