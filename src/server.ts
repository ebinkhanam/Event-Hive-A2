import {app} from "./app";
import {config} from "./config/env";
import {initDB} from "./config/schemas";

export const startServer = async (): Promise<void> => {
    // try {
    //     await initDB()
    //     console.log('Database connected !!')
    //     app.listen(config.port,(error) => {
    //         if (error){
    //             console.error("failed to start ", error)
    //             process.exit(1)
    //         }
    //         console.log(`port start on ${config.port}`)
    //     })
    // }catch (error){
    //   console.error('Failed Database !!', error)
    //   process.exit(1)
    // }
}

// startServer()

export default app
