import express,{Application} from 'express'
import cors from 'cors'
import swaggerUi from 'swagger-ui-express'
import userRoute from './user/user.routes'
import { swaggerSpec } from './swagger'
import propertyRoute from './property/property.routes'

const app:Application =express()

app.use(express.json())
app.use(cors())

app.use('/user',userRoute)
app.use('/property',propertyRoute)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))
export default app;