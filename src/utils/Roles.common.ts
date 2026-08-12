import * as permission from './Permissions.common'





export const UserPermission=[
permission.CREATE_USER,
permission.GET_USER,
permission.UPDATE_USER,
permission.DELETE_USER,
  permission.CREATE_PROPERTY,
    permission.GET_PROPERTY,
    permission.UPDATE_PROPERTY,
    permission.DELETE_PROPERTY,
    permission.CREATE_INQUIRY
]

export const AdminPermission = [
  permission.CREATE_USER,
  permission.GET_USER,
  permission.UPDATE_USER,
  permission.DELETE_USER,
  permission.GET_PROPERTY,
  permission.UPDATE_PROPERTY,
  permission.DELETE_PROPERTY
]


export const GuestPermission = [
   permission.CREATE_USER,
  permission.GET_PROPERTY
]

