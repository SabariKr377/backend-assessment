import jwt,{SignOptions} from 'jsonwebtoken';


export const createtoken=(
    payload:object,
    secret:string,
    expiresIn:SignOptions["expiresIn"]
):string=>{
     return jwt.sign(payload, secret, {
    expiresIn,
  });
}

